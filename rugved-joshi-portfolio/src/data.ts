import { Project, WorkExperience, Skill } from './types';

export const PERSONAL_INFO = {
  name: 'Rugved Joshi',
  title: 'Website Developer & Graphic Designer',
  subTitle: 'Helping small businesses grow online with smart, affordable, AI-powered digital solutions 🚀',
  bio: 'Hi, I’m Rugved Joshi — helping small businesses grow online with smart, affordable, AI-powered digital solutions 🚀\n\nI create modern websites 🌐, eye-catching thumbnails 🎨, product marketing designs 📢, menus 🍽️, and professional service cards 💼 that help small businesses look professional and attract more customers ✨\n\nI believe every small business deserves a strong online presence without spending a huge budget 💡\n\nUsing AI tools, I help businesses save time ⏳, improve branding ✨, and grow faster 📈 in a simple, affordable, and professional way 🤝\n\nLet’s build something amazing for your business! 🚀',
  email: 'joshirugved10@gmail.com',
  phone: '+919881880364',
  whatsappUrl: 'https://wa.me/919881880364',
  gmailUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=joshirugved10@gmail.com',
  mailtoUrl: 'mailto:joshirugved10@gmail.com',
  location: 'Maharashtra, India',
  github: 'https://github.com',
  linkedin: 'https://linkedin.com',
  education: [
    {
      degree: 'Bachelor of Technology in Computer Science',
      institution: 'Savitribai Phule Pune University',
      duration: '2021 - 2025',
      grade: 'First Class with Distinction'
    }
  ]
};

export const SKILLS: Skill[] = [
  // Frontend
  { name: 'React (v19) / Next.js', level: 95, category: 'Frontend' },
  { name: 'TypeScript', level: 92, category: 'Frontend' },
  { name: 'Tailwind CSS v4', level: 96, category: 'Frontend' },
  { name: 'Framer Motion / Motion', level: 88, category: 'Frontend' },
  { name: 'Redux Toolkit & Zustand', level: 90, category: 'Frontend' },
  
  // Backend
  { name: 'Node.js / Express', level: 94, category: 'Backend' },
  { name: 'GraphQL & REST APIs', level: 91, category: 'Backend' },
  { name: 'PostgreSQL / MongoDB', level: 88, category: 'Backend' },
  { name: 'Drizzle ORM / Prisma', level: 85, category: 'Backend' },
  { name: 'Firebase & Firestore', level: 90, category: 'Backend' },

  // Cloud & Ops
  { name: 'Docker', level: 83, category: 'Cloud & Ops' },
  { name: 'AWS (S3, Lambda, EC2)', level: 86, category: 'Cloud & Ops' },
  { name: 'CI/CD Pipelines (GitHub Actions)', level: 82, category: 'Cloud & Ops' },
  { name: 'Vercel / Cloud Run', level: 89, category: 'Cloud & Ops' },

  // AI & Tools
  { name: 'Gemini SDK & OpenAI API', level: 87, category: 'AI & Tools' },
  { name: 'Git & Agile Workflows', level: 94, category: 'AI & Tools' },
  { name: 'UI/UX Design (Figma)', level: 80, category: 'AI & Tools' },
  { name: 'System Architecture', level: 85, category: 'AI & Tools' }
];

export const WORK_EXPERIENCE: WorkExperience[] = [
  {
    id: 'exp1',
    role: 'Website Developer',
    company: 'Website Development Services 🌐',
    location: 'Freelance',
    duration: '2025 - Present',
    description: 'Providing fast, affordable, and fully responsive website design and development services for small businesses and creators.',
    bullets: [],
    skills: [],
    isCurrent: true
  },
  {
    id: 'exp2',
    role: 'Graphic Designer',
    company: 'Graphic Design Services 🎨',
    location: 'Freelance',
    duration: '2025 - Present',
    description: 'Designing engaging, professional, and high-impact visuals to help small businesses stand out and thrive.',
    bullets: [
      'Thumbnail Design for YouTube, ads & social media 📸',
      'Product Marketing Creatives & Promotional Designs 📢',
      'Menu Design for cafés, restaurants & local businesses 🍽️',
      'Service Cards & Business Promotional Materials 💼',
      'Social Media Posts & Branding Graphics 📱',
      'Website Banners, Hero Sections & Web Graphics 🌐',
      'Logo Enhancement & Brand Visual Design ✨',
      'Posters, Flyers & Business Advertising Designs 📰',
      'AI-Assisted Creative Design for Faster Delivery 🚀',
      'Professional, Clean & Business-Friendly Visuals 🤝',
      'Affordable Designs for Small Businesses 💡',
      'Custom Designs Based on Business Needs 🎯'
    ],
    skills: []
  }
];

export const PROJECTS: Project[] = [
  {
    id: 'proj1',
    title: 'Aura SaaS Dashboard',
    description: 'An elegant real-time financial tracking dashboard delivering actionable enterprise analytics.',
    longDescription: 'Aura is a high-fidelity workspace dashboard focusing on deep, real-time analytics. Built on top of React 19, the dashboard handles multi-stream market trends, budgets, and automated transactional alerts. Designed to feel deeply tactile, every card uses smooth physics-based transitions, sub-pixel rendering, and is fully accessible. It also includes an advanced export engine providing PDF/CSV sheets seamlessly.',
    category: 'Full-Stack',
    tags: ['React 19', 'Zustand', 'Recharts', 'Tailwind CSS'],
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    featured: true,
    metrics: '40% load acceleration'
  },
  {
    id: 'proj2',
    title: 'Synapse — AI Notes Suite',
    description: 'A professional markdown workspace powered by Gemini API, offering auto-summaries and tags.',
    longDescription: 'Synapse is an offline-capable document workspace that deeply integrates the Gemini API model. It parses, transforms, and organizes long-form Markdown files dynamically. While you draft, Synapse runs discrete server-side text analyses to automatically categorise concepts, suggest related literature, and highlight key action items in clean, minimal tables.',
    category: 'AI & Data',
    tags: ['Gemini API', 'TypeScript', 'Tailwind v4', 'Node.js'],
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    featured: true,
    metrics: '1.2s avg response'
  },
  {
    id: 'proj3',
    title: 'Zephyr — Cloud Pipeline',
    description: 'A minimalist DevOps dashboard that monitors status codes, container limits, and CPU loads.',
    longDescription: 'Zephyr is a lightweight developer telemetry monitor displaying live cluster performance, Docker socket metrics, and CDN caches. By combining persistent WebSockets with standard CSS transformations, Zephyr creates a smooth visual timeline free from unnecessary clutter. It provides developers an instant health look without opening dense cloud provider logs.',
    category: 'Cloud Systems',
    tags: ['WebSockets', 'Express', 'Framer Motion', 'Docker'],
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    featured: false,
    metrics: '99.99% active watch'
  },
  {
    id: 'proj4',
    title: 'Vivid — Design Token Engine',
    description: 'A modular, high-contrast playground creating cohesive, custom-styled Tailwind theme assets.',
    longDescription: 'Vivid acts as a single-view, developer-focused utility that designs cohesive, accessible theme layouts based on single color anchors. Using standard WCAG color-contrast ratios, Vivid auto-generates balanced light and dark scales, exports modular CSS `@theme` properties, and maps custom tokens to simple copyable JSON formats instantly.',
    category: 'UI/UX & Mobile',
    tags: ['Tailwind v4', 'UI/UX Design', 'D3.js Color', 'JSON Exporter'],
    imageUrl: 'https://images.unsplash.com/photo-1541462608143-67571c6738dd?auto=format&fit=crop&w=800&q=80',
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    featured: false,
    metrics: 'Perfect Contrast scores'
  }
];
