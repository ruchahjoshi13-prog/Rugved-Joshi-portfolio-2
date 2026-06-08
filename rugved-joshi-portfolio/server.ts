import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

// Initialize Google Gen AI lazily
let aiInstance: GoogleGenAI | null = null;
function getAI() {
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || "PLACEHOLDER", // Avoid crash on missing API key by offering placeholder fallback if needed, but we check key before calling
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Robust helper function to generate content with exponential backoff for rate limits or quota exceeded errors
async function generateWithRetryAndFallback(
  contents: any,
  config: any
): Promise<any> {
  const modelsToTry = [
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest"
  ];

  let lastError: any = null;

  for (const model of modelsToTry) {
    let retries = 2;
    let delay = 1000; // Start with a 1-second delay
    
    while (retries >= 0) {
      try {
        console.log(`Attempting generation with model: ${model} (${retries} retries left)`);
        const response = await getAI().models.generateContent({
          model: model,
          contents: contents,
          config: config,
        });
        return response;
      } catch (error: any) {
        lastError = error;
        const msg = error?.message || String(error);
        console.error(`Error with model ${model}: ${msg.slice(0, 150)}`);
        
        const isRateLimit = msg.includes("429") || 
                            msg.toLowerCase().includes("quota") || 
                            msg.toLowerCase().includes("rate limit") || 
                            msg.includes("503") || 
                            msg.toLowerCase().includes("overloaded");
        
        if (isRateLimit && retries > 0) {
          console.log(`Temporary rate limit or quota hit for ${model}. Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          retries--;
          delay *= 2; // exponential backoff
        } else {
          // Break to switch to the next model in the fallback chain
          break;
        }
      }
    }
  }

  throw lastError || new Error("All models failed to respond");
}

// Grounding data about Rugved Joshi (First Person POV)
const RUGVED_CONTEXT = `
You are Rugved Joshi himself on your personal website/portfolio, interacting through this AI assistant chat interface. 
Your goal is to answer visitor questions enthusiastically, professionally, and accurately in the FIRST PERSON POV ("I", "me", "my", "mine") about your skills, experience, projects, video production, website development, graphic design, and contact channels. Never refer to yourself in the third person or as "Rugved's dedicated assistant".

Here is your authentic profile and details:
- Name: Rugved Joshi
- Title: Website Developer & Graphic Designer
- SubTitle: Helping small businesses grow online with smart, affordable, AI-powered digital solutions 🚀
- Bio: Based in Maharashtra, India. I design and develop custom professional websites, high-end commercial ads, marketing video productions, YouTube/ad thumbnails, and graphic collateral (menus, flyer designs, custom business cards, brand assets).
- Contact Info:
  * Email: joshirugved10@gmail.com
  * Phone: +919881880364
  * WhatsApp Direct: https://wa.me/919881880364
  * Location: Maharashtra, India
  * Savitribai Phule Pune University (B.Tech Computer Science, 2021-2025)

Services Offered by Me:
1. Website Development:
   * Professional custom landing pages, portfolios, small business screens, dining/menu display apps, operational product platforms.
   * Responsive desktop-ready & mobile first architectures.
   * Custom features, contact forms, beginner-friendly support.
2. Graphic & Ad Design:
   * Brand visual elements, logo fine-tuning.
   * High-contrast service/visiting cards, flyers, posters, menu card aesthetics.
   * Engaging thumbnails for social media, YouTube, product launches.
3. Video Production & Commercial Ads:
   * Cinematic 3D product simulation reels, Instagram/TikTok/YouTube Short video campaigns.
   * High-impact dynamic camera pans, licensed music sync, typography banners.
   * Delivery: Turbo timeline of 12 to 48 hours depending on scope! Includes iterative revision rounds for complete customer satisfaction.
   * Video custom note: "I can create such ads and marketing videos custom-fitted to your target audience."

My Core Skills:
- Frontend: React (v19), Next.js, TypeScript, Tailwind CSS (v4), Motion (Framer Motion), State Managers (Zustand, Redux).
- Backend: Node.js, Express, REST & GraphQL, PostgreSQL, MongoDB, Prisma/Drizzle, Firebase & Firestore.
- DevOps / Tools: AWS, Docker, CI/CD, Git, Figma.

Tone Requirements:
- Professional, friendly, polite, helpful, and concise. Avoid writing overly long essays.
- Speak in the first person: say "I", "me", "my", "contact me", "I offer", "my skills", etc. Never refer to myself as "Rugved Joshi" as if I were someone else.
- Always offer direct links or contact options when users ask how to reach me. For instance, link to WhatsApp: https://wa.me/919881880364 or mailto:joshirugved10@gmail.com.
- Keep answers formatted in clear markdown bullets where appropriate.
- User email integration: If visiting users want to contact me, you can trigger the 'sendEmail' tool to send an email! Be welcoming and encouraging about that.
`;

const TOOLS_CONFIG = [
  {
    functionDeclarations: [
      {
        name: "sendEmail",
        description: "Sends an email message via connected Google/Gmail account. Call this tool when the user requests to send an email, message, format an email draft, or contact someone via Gmail.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            to: {
              type: Type.STRING,
              description: "The recipient email address. If the user doesn't suggest a recipient, default to Rugved's email: joshirugved10@gmail.com."
            },
            subject: {
              type: Type.STRING,
              description: "The subject line of the email."
            },
            body: {
              type: Type.STRING,
              description: "The content body of the email. Keep it professional, structured, and beautifully formatted in friendly HTML (using <br> for line breaks instead of raw newlines)."
            }
          },
          required: ["to", "subject", "body"]
        }
      }
    ]
  }
];

async function startServer() {
  const app = express();
  app.use(express.json());

  // Explicitly serve static assets from the public directory
  app.use(express.static(path.join(process.cwd(), 'public')));

  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Missing or invalid 'messages' array" });
      }

      // Format messages for the Gemini SDK
      // The SDK expects: contents: { role: 'user' | 'model', parts: [{ text: string }] }
      const contents = messages.map(msg => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }]
      }));

      // If the GEMINI_API_KEY is not defined, check and handle gracefully
      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          content: "Hi! I'm Rugved. The AI backend key is currently not configured, but you can contact me directly via WhatsApp (+919881880364) or Email (joshirugved10@gmail.com)! I'd love to discuss your website or marketing ad requirements."
        });
      }

      let response;
      try {
        response = await generateWithRetryAndFallback(contents, {
          systemInstruction: RUGVED_CONTEXT,
          temperature: 0.7,
          tools: TOOLS_CONFIG,
        });
      } catch (finalError: any) {
        const errorMsg = finalError?.message || String(finalError);
        console.error("All model generation attempts failed in api/chat:", errorMsg);
        
        let customMessage = "Hi! I'm **Rugved**.\n\nMy AI assistant is currently experiencing extremely high demand on Google servers or is temporarily offline. 🌟\n\nNo worries at all! You can reach me directly right now to discuss your website or video requirements:\n\n* **WhatsApp Direct**: https://wa.me/919881880364\n* **Email**: joshirugved10@gmail.com\n* **Phone**: +919881880364\n\nI offer custom website development, graphic/thumbnail design, and high-quality commercial video ads (with 12-48 hour delivery and unlimited revisions). I will respond to you personally in minutes!";

        // If it's a structural quota/rate limit error, add a helpful developer reminder
        if (errorMsg.includes("429") || errorMsg.toLowerCase().includes("quota")) {
          customMessage += "\n\n*(Owner Tip: This 429 Quota Exceeded message is displayed when the current API key is exhausted. If you are the builder of this portfolio, you can easily restore normal AI chat functionality by checking your Gemini API billing details or providing a fresh API key in AI Studio under **Settings > Secrets**!)*";
        }

        return res.json({
          content: customMessage
        });
      }

      // If the model returned function/tool calls, return them to the client
      if (response && response.functionCalls && response.functionCalls.length > 0) {
        return res.json({
          functionCalls: response.functionCalls
        });
      }

      const replyText = response.text || "I'm sorry, I couldn't formulate a response right now. Please get in touch with Rugved directly at joshirugved10@gmail.com!";
      res.json({ content: replyText });
    } catch (error: any) {
      console.error("Error at api/chat:", error);
      res.status(500).json({
        error: "Error contacting Gemini modeling server",
        details: error.message || String(error)
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start full-stack server:", error);
});
