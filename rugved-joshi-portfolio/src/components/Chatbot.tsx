import { useState, useRef, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  RefreshCw, 
  ExternalLink, 
  ArrowRight,
  User,
  MessageCircle,
  HelpCircle,
  Mail,
  Check,
  Loader2,
  AlertCircle,
  Briefcase,
  CreditCard
} from 'lucide-react';
import { 
  auth, 
  signInWithGoogleAndGmail, 
  getCachedAccessToken, 
  setCachedAccessToken 
} from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  emailDraft?: {
    to: string;
    subject: string;
    body: string;
    status: 'draft' | 'sending' | 'sent' | 'failed' | 'cancelled';
    error?: string;
  };
}

// Gmail send helpers
function buildRawEmail(to: string, subject: string, body: string): string {
  const email = [
    `To: ${to}`,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    `MIME-Version: 1.0`,
    `Content-Type: text/html; charset=utf-8`,
    `Content-Transfer-Encoding: 7bit`,
    ``,
    `<div>${body.replace(/\n/g, '<br/>')}</div>`
  ].join('\r\n');

  const base64 = btoa(unescape(encodeURIComponent(email)));
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const sendGmailApi = async (token: string, to: string, subject: string, body: string) => {
  const raw = buildRawEmail(to, subject, body);
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ raw })
  });
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || 'Failed to send email via Gmail API');
  }
};

const SUGGESTIONS = [
  "Send E-mail to Rugved as Hii!!",
  "--send HI! to me",
  "What services do you offer?",
  "How fast can you deliver video ads?",
  "How can I contact Rugved?",
  "What is your tech stack?"
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi! I'm **Rugved**. 🚀\n\nAsk me anything about my web development, digital solutions, or commercial ad creation services! Connect your Google Account below to unlock powerful features. You can even asks me to dispatch emails to me or anyone directly using **Gmail**!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [hasGmailAccessToken, setHasGmailAccessToken] = useState<boolean>(false);

  // Sync Firebase Auth status and cached access token status on mount and state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setHasGmailAccessToken(!!getCachedAccessToken());
    });
    return unsubscribe;
  }, []);

  // Safe wrapper for trigger Google popup and getting access token (Google OAuth flow)
  const promptSignIn = async () => {
    try {
      const result = await signInWithGoogleAndGmail();
      if (result) {
        setHasGmailAccessToken(true);
        setCurrentUser(result.user);
        return result.accessToken;
      }
    } catch (err: any) {
      console.error("Gmail Sign-in error:", err);
    }
    return null;
  };

  // Dispatch Draft Handler
  const handleSendDraft = async (msgId: string, to: string, subject: string, body: string) => {
    // Update message state to show sending status
    setMessages(prev => prev.map(m => {
      if (m.id === msgId && m.emailDraft) {
        return { ...m, emailDraft: { ...m.emailDraft, status: 'sending', error: undefined } };
      }
      return m;
    }));

    try {
      // 1. Resolve or refresh access token
      let token = getCachedAccessToken();
      if (!token) {
        token = await promptSignIn();
      }

      if (!token) {
        throw new Error("Authorization is required to send emails via Gmail. Access token not available.");
      }

      // 2. Transmit via the Gmail API directly
      await sendGmailApi(token, to, subject, body);

      // 3. Update status to 'sent'
      setMessages(prev => prev.map(m => {
        if (m.id === msgId && m.emailDraft) {
          return { ...m, emailDraft: { ...m.emailDraft, status: 'sent' } };
        }
        return m;
      }));

      // 4. Offer a pleasant receipt validation message in the conversation timeline
      const confirmMsg: Message = {
        id: Math.random().toString(),
        role: 'assistant',
        content: `Woohoo! I've successfully dispatched that email to **${to}** with subject *"${subject}"*! 📬 It went securely through your connected Gmail account.\n\nLet me know if I can draft another message for you.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, confirmMsg]);
    } catch (err: any) {
      console.error("Failed to send draft:", err);
      setMessages(prev => prev.map(m => {
        if (m.id === msgId && m.emailDraft) {
          return { 
            ...m, 
            emailDraft: { 
              ...m.emailDraft, 
              status: 'failed', 
              error: err.message || "An unexpected network error occurred while sending the email." 
            } 
          };
        }
        return m;
      }));
    }
  };

  // Discard draft handler
  const handleCancelDraft = (msgId: string) => {
    setMessages(prev => prev.map(m => {
      if (m.id === msgId && m.emailDraft) {
        return { ...m, emailDraft: { ...m.emailDraft, status: 'cancelled' } };
      }
      return m;
    }));

    const cancelMsg: Message = {
      id: Math.random().toString(),
      role: 'assistant',
      content: "Understood! I've cancelled and discarded that email draft. Let me know if you would like me to draft something else!",
      timestamp: new Date()
    };
    setMessages(prev => [...prev, cancelMsg]);
  };

  // Auto-scroll to the bottom of the message container when messages or loading state change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Format links inside text to display styled clickable anchor tags
  const renderLinks = (text: string, baseKey: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const partsArray: ReactNode[] = [];
    let match;
    let lastIndex = 0;
    let counter = 0;

    while ((match = urlRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        partsArray.push(
          <span key={`${baseKey}-txt-${counter++}`}>
            {text.substring(lastIndex, match.index)}
          </span>
        );
      }
      const url = match[1];
      let cleanUrl = url;
      let suffix = "";
      if (url.endsWith(')') || url.endsWith('.') || url.endsWith(',')) {
        cleanUrl = url.slice(0, -1);
        suffix = url.slice(-1);
      }
      
      const isWhatsApp = cleanUrl.includes('wa.me');
      const label = isWhatsApp ? 'WhatsApp Direct' : cleanUrl.includes('mailto:') ? 'Email Rugved' : 'Visit link';

      partsArray.push(
        <a
          key={`${baseKey}-link-${counter++}`}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-300 hover:text-sky-200 underline inline-flex items-center gap-0.5 font-semibold transition-colors mx-0.5"
        >
          {label}
          <ExternalLink className="w-3 h-3 inline" />
        </a>
      );

      if (suffix) {
        partsArray.push(
          <span key={`${baseKey}-sfx-${counter++}`}>
            {suffix}
          </span>
        );
      }
      lastIndex = urlRegex.lastIndex;
    }
    if (lastIndex < text.length) {
      partsArray.push(
        <span key={`${baseKey}-txt-end`}>
          {text.substring(lastIndex)}
        </span>
      );
    }
    return partsArray;
  };

  // Convert rich segments into standard nested elements (Framer list design, strong bold sections)
  const renderMessageContent = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      let isBullet = false;
      let cleanLine = line;
      if (line.trim().startsWith('* ')) {
        isBullet = true;
        cleanLine = line.trim().substring(2);
      } else if (line.trim().startsWith('- ')) {
        isBullet = true;
        cleanLine = line.trim().substring(2);
      }

      const inlineParts: ReactNode[] = [];
      const boldRegex = /\*\*(.*?)\*\*/g;
      let match;
      let lastIndex = 0;

      while ((match = boldRegex.exec(cleanLine)) !== null) {
        if (match.index > lastIndex) {
          const textSegment = cleanLine.substring(lastIndex, match.index);
          inlineParts.push(...renderLinks(textSegment, `line-${lineIdx}-part-${lastIndex}`));
        }
        inlineParts.push(
          <strong key={`line-${lineIdx}-bold-${match.index}`} className="font-extrabold text-white">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < cleanLine.length) {
        const textSegment = cleanLine.substring(lastIndex);
        inlineParts.push(...renderLinks(textSegment, `line-${lineIdx}-part-${lastIndex}`));
      }

      const lineNode = <span className="inline">{inlineParts}</span>;

      if (isBullet) {
        return (
          <li key={lineIdx} className="ml-4 list-disc mb-1.5 pl-0.5 text-slate-100 leading-relaxed text-sm">
            {lineNode}
          </li>
        );
      }

      return (
        <p key={lineIdx} className={line.trim() === '' ? 'h-2' : 'mb-2 text-slate-100 leading-relaxed text-sm'}>
          {lineNode}
        </p>
      );
    });
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Package conversation structure for the backend API
      const conversationHistory = [...messages, userMsg].map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: conversationHistory })
      });

      if (!res.ok) {
        throw new Error("Failed to communicate with chat proxy server");
      }

      const data = await res.json();
      
      // If the model output a function call request for email dispatch
      if (data.functionCalls && data.functionCalls.length > 0) {
        const call = data.functionCalls[0];
        if (call.name === 'sendEmail') {
          const args = call.args || {};
          const draftMsg: Message = {
            id: Math.random().toString(),
            role: 'assistant',
            content: `I've drafted the message using Gmail integration! 📨 Please review and confirm the email details below before sending:`,
            timestamp: new Date(),
            emailDraft: {
              to: args.to || "joshirugved10@gmail.com",
              subject: args.subject || "Collaboration inquiry regarding Services",
              body: args.body || "",
              status: 'draft'
            }
          };
          setMessages(prev => [...prev, draftMsg]);
          setIsLoading(false);
          return;
        }
      }

      const assistantMsg: Message = {
        id: Math.random().toString(),
        role: 'assistant',
        content: data.content || "I'm sorry, I encountered a temporary problem trying to process your question. Please write directly to Rugved at joshirugved10@gmail.com!",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      const errorMsg: Message = {
        id: Math.random().toString(),
        role: 'assistant',
        content: "Oops! I'm having difficulty connecting to the remote AI servers. Please verify your connection, or contact Rugved directly:\n\n* **Email**: [joshirugved10@gmail.com](mailto:joshirugved10@gmail.com)\n* **WhatsApp**: [Chat Direct](https://wa.me/919881880364)",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (actionType: 'portfolio' | 'contact' | 'pricing', promptText: string) => {
    let targetId = '';
    if (actionType === 'portfolio') targetId = 'projects';
    else if (actionType === 'contact') targetId = 'contact';
    else if (actionType === 'pricing') targetId = 'faq';

    if (targetId) {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }

    handleSendMessage(promptText);
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: "Hi! I'm **Rugved**. 🚀\n\nAsk me anything about my web development, graphic design, or commercial ad creation services, and how we can collaborate! Or select a common topic below to get started.",
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Interactive Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: 'spring', damping: 20, stiffness: 250 }}
            className="absolute bottom-16 right-0 w-[90vw] sm:w-[400px] h-[550px] bg-[#090d1a] border border-indigo-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header Section */}
            <div className="px-4 py-3 bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-slate-950 border-b border-indigo-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <button 
                  type="button"
                  onClick={async () => {
                    if (hasGmailAccessToken) {
                      setCachedAccessToken(null);
                      await auth.signOut();
                      setHasGmailAccessToken(false);
                    } else {
                      await promptSignIn();
                    }
                  }}
                  title={hasGmailAccessToken ? "Signed in with Google. Click to break/logout." : "Connect Google Account for Gmail integration"}
                  className="relative cursor-pointer group focus:outline-none"
                >
                  {currentUser?.photoURL ? (
                    <img 
                      src={currentUser.photoURL} 
                      alt={currentUser.displayName || "User"} 
                      className="w-8 h-8 rounded-xl border border-indigo-500/40 shrink-0 object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="p-2 bg-indigo-500/15 group-hover:bg-indigo-500/25 rounded-xl border border-indigo-500/25 text-indigo-400 transition-colors">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}
                  <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-2 border-[#090d1a] rounded-full ${hasGmailAccessToken ? 'bg-emerald-500' : 'bg-amber-450 animate-pulse'}`} />
                </button>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-1">
                    Ask Rugved 
                    {hasGmailAccessToken && <span className="inline-block w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />}
                  </h3>
                  <p className="text-[9px] text-slate-450 font-mono tracking-tight flex items-center gap-1">
                    {hasGmailAccessToken ? (
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        Gmail Synced <Check className="w-2.5 h-2.5 text-emerald-400" />
                      </span>
                    ) : (
                      <span>Gmail Integration Ready</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Reset Conversation */}
                <button
                  onClick={clearChat}
                  title="Reset conversation"
                  className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                {/* Close Widget */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messaging Timeline Section */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/25 scrollbar-thin scrollbar-thumb-slate-800">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Left avatar for assistant */}
                  {msg.role === 'assistant' && (
                    <div className="p-1.5 h-8 w-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[80%] rounded-xl p-3 text-sm border ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 border-indigo-500 text-white rounded-tr-none'
                      : 'bg-[#10162e] border-slate-800/80 text-slate-100 rounded-tl-none'
                  }`}>
                    {msg.role === 'user' ? (
                      <p className="leading-relaxed">{msg.content}</p>
                    ) : (
                      <div className="space-y-1">
                        {renderMessageContent(msg.content)}
                      </div>
                    )}

                    {/* Integrated Gmail Action & Preview Card */}
                    {msg.emailDraft && (
                      <div className="mt-3 p-3 bg-slate-950 border border-indigo-500/20 rounded-xl space-y-2.5 text-xs text-slate-200">
                        <div className="flex items-center justify-between pb-1.5 border-b border-indigo-950">
                          <div className="flex items-center gap-1.5 font-bold text-indigo-400">
                            <Mail className="w-3.5 h-3.5" />
                            <span>Gmail Composer</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider ${
                            msg.emailDraft.status === 'sent' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            msg.emailDraft.status === 'sending' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                            msg.emailDraft.status === 'cancelled' ? 'bg-slate-800 text-slate-450 border border-slate-750' :
                            msg.emailDraft.status === 'failed' ? 'bg-rose-500/10 text-rose-450 border border-rose-500/20' :
                            'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {msg.emailDraft.status}
                          </span>
                        </div>

                        <div className="space-y-1 font-sans">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-slate-500 w-12 font-mono shrink-0">To:</span>
                            <span className="text-slate-200 font-medium break-all">{msg.emailDraft.to}</span>
                          </div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-slate-500 w-12 font-mono shrink-0">Subject:</span>
                            <span className="text-slate-200 font-medium">{msg.emailDraft.subject}</span>
                          </div>
                          <div className="mt-2 p-2.5 bg-slate-900 border border-slate-950 rounded-lg text-[11px] leading-relaxed max-h-[125px] overflow-y-auto whitespace-pre-wrap text-slate-300 scrollbar-thin">
                            {msg.emailDraft.body}
                          </div>
                        </div>

                        {msg.emailDraft.error && (
                          <div className="p-2 bg-rose-500/5 border border-rose-500/15 rounded-lg flex items-start gap-1.5 text-[11px] text-rose-400">
                            <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                            <span>{msg.emailDraft.error}</span>
                          </div>
                        )}

                        {/* Action buttons list */}
                        <div className="pt-1 flex gap-2 justify-end">
                          {msg.emailDraft.status === 'draft' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCancelDraft(msg.id)}
                                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 border border-slate-800 rounded-lg transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSendDraft(msg.id, msg.emailDraft!.to, msg.emailDraft!.subject, msg.emailDraft!.body)}
                                className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold rounded-lg flex items-center gap-1.5 transition-all shadow-md shadow-indigo-950/20 cursor-pointer"
                              >
                                {!hasGmailAccessToken && <span className="inline-block w-2 h-2 bg-amber-400 rounded-full animate-ping" />}
                                <span>{!hasGmailAccessToken ? 'Connect & Send' : 'Send via Gmail'}</span>
                              </button>
                            </>
                          )}
                          {msg.emailDraft.status === 'sending' && (
                            <div className="flex items-center gap-1.5 text-xs text-indigo-400 py-1 font-medium">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Authorizing & sending...</span>
                            </div>
                          )}
                          {msg.emailDraft.status === 'sent' && (
                            <div className="flex items-center gap-1.5 text-xs text-emerald-400 py-1 font-semibold">
                              <Check className="w-4 h-4" />
                              <span>Email sent successfully!</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <span className="block text-[8px] mt-1 text-slate-400 text-right">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Right avatar for user */}
                  {msg.role === 'user' && (
                    <div className="p-1.5 h-8 w-8 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}

              {/* Bot typing loader indicator */}
              {isLoading && (
                <div className="flex gap-2.5 items-start justify-start">
                  <div className="p-1.5 h-8 w-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 animate-pulse text-indigo-400" />
                  </div>
                  <div className="bg-[#10162e] border border-indigo-500/25 rounded-xl rounded-tl-none px-3.5 py-2.5 flex items-center gap-2.5 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce shadow-[0_0_8px_rgba(129,140,248,0.7)]" style={{ animationDelay: '0ms' }} />
                      <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce shadow-[0_0_8px_rgba(129,140,248,0.7)]" style={{ animationDelay: '150ms' }} />
                      <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce shadow-[0_0_8px_rgba(129,140,248,0.7)]" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-[11px] text-indigo-300 font-mono tracking-wider animate-pulse select-none uppercase font-bold pr-1">typing...</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions Shelf */}
            {messages.length === 1 && (
              <div className="px-4 py-3 bg-[#070b14] border-t border-slate-900 space-y-1.5">
                <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                  <HelpCircle className="w-3 h-3 text-indigo-400" /> Suggestion Prompts
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {SUGGESTIONS.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(suggestion)}
                      className="text-left py-1.5 px-2 bg-slate-900 hover:bg-slate-850/80 border border-slate-800 hover:border-indigo-500/30 text-[11px] text-slate-300 rounded-lg hover:text-white transition-all overflow-hidden text-ellipsis whitespace-nowrap flex items-center justify-between group cursor-pointer"
                    >
                      <span className="truncate">{suggestion}</span>
                      <ArrowRight className="w-3 h-3 shrink-0 text-slate-600 group-hover:text-indigo-400 transition-colors ml-1" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Actions Grid */}
            <div className="px-4 py-2.5 bg-[#070b14] border-t border-slate-900">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickAction('portfolio', "Show me Rugved's projects and web apps")}
                  className="py-2 px-1 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 hover:border-indigo-500/40 text-center rounded-xl transition-all duration-200 flex flex-col items-center justify-center gap-1 group cursor-pointer"
                >
                  <Briefcase className="w-4 h-4 text-indigo-400 group-hover:text-indigo-300 group-hover:scale-110 transition-all duration-200" />
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-350 group-hover:text-white transition-colors">View Portfolio</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAction('pricing', "What are your services, plans, pricing details, and payment structure?")}
                  className="py-2 px-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 text-center rounded-xl transition-all duration-200 flex flex-col items-center justify-center gap-1 group cursor-pointer"
                >
                  <CreditCard className="w-4 h-4 text-emerald-400 group-hover:text-emerald-300 group-hover:scale-110 transition-all duration-200" />
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-350 group-hover:text-white transition-colors">See Pricing</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAction('contact', "How can I contact Rugved directly and draft an email?")}
                  className="py-2 px-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 text-center rounded-xl transition-all duration-200 flex flex-col items-center justify-center gap-1 group cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-amber-450 group-hover:text-amber-350 group-hover:scale-110 transition-all duration-200" />
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-350 group-hover:text-white transition-colors">Contact Me</span>
                </button>
              </div>
            </div>

            {/* User Message Input Panel */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="p-3 bg-slate-950 border-t border-slate-900 flex gap-2"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Message Ask Rugved..."
                className="flex-1 px-3 py-2 bg-slate-900 text-sm font-sans text-white border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500/60 placeholder-slate-500"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors cursor-pointer flex items-center justify-center shrink-0"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Action Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-full flex items-center justify-center shadow-lg shadow-indigo-950/30 cursor-pointer border border-indigo-400/20 hover:border-indigo-300/30 transition-all focus:outline-none"
        aria-label="Toggle Ask Rugved Assistant chat"
      >
        <MessageCircle className="w-6 h-6" />
      </motion.button>
    </div>
  );
}
