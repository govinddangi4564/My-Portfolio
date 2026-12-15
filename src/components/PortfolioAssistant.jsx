import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  LoaderCircle,
  MessageCircle,
  Mail,
  FileText,
} from "lucide-react";
import { profile } from "../data/profile";
import { trackEvent } from "../utils/analytics";

const STARTER_PROMPTS = [
  "What Java microservices has Govind built?",
  "Tell me about DelayShield AI (Top 106).",
  "Which projects use Google Gemini or NLP?",
  "How can I contact or schedule a call?",
];

const INITIAL_MESSAGE = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I'm Govind's portfolio AI assistant. Ask me about his Java / Spring Boot microservices, AI & NLP projects, education, or availability — answers are grounded strictly in his portfolio and resume.",
};

const SAFE_URL_RE = /^(https?:\/\/|mailto:|\/)/i;

function renderInline(text, keyPrefix) {
  // Matches: **bold** | [label](url) | `code` | bare https:// URL
  const tokenRe =
    /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|`[^`]+`|https?:\/\/[^\s)]+)/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith("**") && token.endsWith("**")) {
      const inner = token.slice(2, -2);
      parts.push(
        <strong key={key} className="font-semibold text-accent">
          {renderInline(inner, `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch && SAFE_URL_RE.test(linkMatch[2].trim())) {
        const label = linkMatch[1];
        const href = linkMatch[2].trim();
        parts.push(
          <a
            key={key}
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel={href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
            className="underline decoration-accent/50 underline-offset-2 text-accent hover:decoration-accent font-medium break-words"
          >
            {label}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-surface border border-[var(--border)] font-mono text-[0.76rem] text-text"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (/^https?:\/\//i.test(token)) {
      parts.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-accent/50 underline-offset-2 text-accent hover:decoration-accent font-medium break-all"
        >
          {token}
        </a>
      );
    } else {
      parts.push(token);
    }

    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function FormattedMessage({ text }) {
  const lines = text.split("\n");
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = (key) => {
    if (!listItems.length) return;
    if (listType === "ol") {
      blocks.push(
        <ol key={`ol-${key}`} className="list-decimal list-inside space-y-1.5 my-1.5">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item, `ol-${key}-${i}`)}
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${key}`} className="space-y-1.5 my-1.5">
          {listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-secondary shrink-0 mt-2" />
              <span className="min-w-0 flex-1 break-words">
                {renderInline(item, `ul-${key}-${i}`)}
              </span>
            </li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }

    const headingMatch = /^#{1,4}\s+(.+)$/.exec(line);
    if (headingMatch) {
      flushList(index);
      blocks.push(
        <h3
          key={`h-${index}`}
          className="font-syne text-[0.86rem] font-bold text-text pt-1.5 pb-0.5 border-b border-[var(--border)]"
        >
          {renderInline(headingMatch[1], `h-${index}`)}
        </h3>
      );
      return;
    }

    const ulMatch = /^[-*•]\s+(.+)$/.exec(line);
    if (ulMatch) {
      if (listType && listType !== "ul") flushList(index);
      listType = "ul";
      listItems.push(ulMatch[1]);
      return;
    }

    const olMatch = /^\d+\.\s+(.+)$/.exec(line);
    if (olMatch) {
      if (listType && listType !== "ol") flushList(index);
      listType = "ol";
      listItems.push(olMatch[1]);
      return;
    }

    flushList(index);
    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed break-words">
        {renderInline(line, `p-${index}`)}
      </p>
    );
  });

  flushList("end");
  return <div className="space-y-1.5">{blocks}</div>;
}

export default function PortfolioAssistant({ isOpen, onClose }) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const id = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text: text.slice(0, 500),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);
    setUnavailable(false);
    trackEvent("assistant_message", { source: rawText ? "prompt_chip" : "typed" });

    try {
      const payloadMessages = nextHistory
        .filter((m) => m.id !== "welcome" && !m.isError)
        .slice(-8)
        .map(({ role, text: content }) => ({ role, text: content }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payloadMessages }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("API_UNAVAILABLE");
      }

      const data = await response.json();
      if (!response.ok) {
        if (data?.code === "NOT_CONFIGURED" || response.status === 503) {
          setUnavailable(true);
        }
        throw new Error(data?.error || "Unable to get a response right now.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply,
        },
      ]);
    } catch (err) {
      const isLocalDev = err?.message === "API_UNAVAILABLE";
      if (isLocalDev) setUnavailable(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          isError: true,
          text: isLocalDev
            ? "The live AI endpoint (/api/chat) runs on Vercel once deployed with GEMINI_API_KEY configured."
            : err?.message ||
              "Could not reach the AI assistant right now. Please try again shortly.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setUnavailable(false);
    setInput("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[1050] flex items-end sm:items-end justify-end sm:p-5 bg-black/50 sm:bg-transparent backdrop-blur-[2px] sm:backdrop-blur-none pointer-events-auto"
          onClick={onClose}
        >
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="assistant-title"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
            }}
            className="w-full sm:w-[400px] h-[82dvh] sm:h-[540px] max-h-[calc(100dvh-1rem)] bg-[var(--modal-bg)] border-t sm:border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-surface-elevated border-b border-[var(--border)] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-accent-soft border border-accent/30 flex items-center justify-center text-accent shrink-0">
                  <Sparkles size={16} />
                </div>
                <div className="min-w-0">
                  <h2
                    id="assistant-title"
                    className="font-syne text-sm font-bold text-text truncate"
                  >
                    Ask About Govind
                  </h2>
                  <p className="font-mono text-[0.6rem] text-muted flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-secondary" />
                    <span>Powered by Gemini · Resume-grounded</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={resetChat}
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  className="p-2 rounded-lg text-muted hover:text-text hover:bg-surface transition-colors"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close AI assistant"
                  className="p-2 rounded-lg text-muted hover:text-text hover:bg-surface transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 font-body text-[0.84rem] leading-relaxed break-words ${
                      msg.role === "user"
                        ? "cta-primary font-medium rounded-br-sm whitespace-pre-wrap"
                        : msg.isError
                          ? "bg-rose-500/10 border border-rose-500/30 text-text rounded-bl-sm whitespace-pre-wrap"
                          : "bg-surface-elevated border border-[var(--border)] text-text rounded-bl-sm"
                    }`}
                  >
                    {msg.role === "assistant" && !msg.isError ? (
                      <FormattedMessage text={msg.text} />
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-surface-elevated border border-[var(--border)] font-mono text-xs text-muted">
                    <LoaderCircle size={13} className="animate-spin text-accent" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}

              {/* Starter Prompts */}
              {messages.length === 1 && !loading && (
                <div className="pt-2 space-y-1.5">
                  <span className="font-mono text-[0.6rem] uppercase tracking-wider text-dimmed block px-0.5">
                    Try asking
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {STARTER_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="text-left px-3 py-2 rounded-xl bg-surface border border-[var(--border)] hover:border-accent/45 hover:bg-accent-soft font-body text-[0.78rem] text-text transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct Fallback Links when API is not configured / local dev */}
              {unavailable && (
                <div className="p-3 rounded-2xl bg-surface border border-[var(--border)] space-y-2">
                  <span className="font-mono text-[0.62rem] uppercase tracking-wider text-dimmed block">
                    Reach Govind directly
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <a
                      href={profile.resumeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("resume_open", { source: "assistant_fallback" })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-elevated border border-[var(--border)] font-mono text-[0.68rem] text-text hover:border-accent/40"
                    >
                      <FileText size={12} className="text-accent" /> Resume
                    </a>
                    <a
                      href={profile.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("whatsapp_click", { source: "assistant_fallback" })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-elevated border border-[var(--border)] font-mono text-[0.68rem] text-accent-secondary hover:border-accent-secondary/40"
                    >
                      <MessageCircle size={12} /> WhatsApp
                    </a>
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-elevated border border-[var(--border)] font-mono text-[0.68rem] text-text hover:border-accent/40"
                    >
                      <Mail size={12} className="text-accent" /> Email
                    </a>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-[var(--border)] bg-surface-elevated flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                maxLength={500}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, or roles..."
                aria-label="Ask a question about Govind"
                className="flex-1 min-w-0 rounded-xl border border-[var(--border-strong)] bg-surface px-3.5 py-2.5 font-body text-base sm:text-sm text-text placeholder:text-dimmed outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="w-10 h-10 rounded-xl cta-primary flex items-center justify-center shrink-0 disabled:opacity-45"
              >
                <Send size={15} />
              </button>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
