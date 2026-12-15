import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal as TerminalIcon, X, Minus, Square } from "lucide-react";
import { projects } from "../data/projects";
import { trackEvent } from "../utils/analytics";

const COMMAND_LIST = [
  "about",
  "projects",
  "skills",
  "achievements",
  "education",
  "contact",
  "resume",
  "clear",
];

export default function Terminal({ isOpen, onClose }) {
  const [expanded, setExpanded] = useState(false);
  const [history, setHistory] = useState([
    { type: "output", text: "Govind Dangi CLI · AI + Java Full Stack Portfolio" },
    {
      type: "output",
      text: "Type a command or click a quick-run chip below.\nAvailable: about, projects, skills, achievements, education, contact, resume, clear, exit",
    },
  ]);
  const [input, setInput] = useState("");
  const inputRef = useRef(null);
  const terminalEndRef = useRef(null);

  const projectSummary = projects
    .map((p, i) => `${i + 1}. ${p.name} — ${p.archLabel}`)
    .join("\n");

  const commands = {
    help: "Available commands:\n  about        - Profile summary\n  projects     - List all projects\n  skills       - Core technical stack\n  achievements - Competitions & workshops\n  education    - Academic background\n  contact      - Email, phone & profiles\n  resume       - Open Govind_Dangi_Resume.pdf\n  clear        - Clear terminal\n  exit         - Close terminal",
    whoami: "govind-dangi (AI + Java Full Stack Developer)",
    about:
      "Govind Dangi — AI + Java Full Stack Developer pursuing B.Tech CSE (2023–2027) at PIEMR, Indore.\nFocused on Java 17, Spring Boot, Spring Cloud Microservices, REST APIs, Hibernate/JPA, PostgreSQL/MySQL, React.js, and Google Gemini / NLP AI integration.",
    projects: `Projects (${projects.length}):\n${projectSummary}`,
    project: `Projects (${projects.length}):\n${projectSummary}`,
    skills:
      "Backend: Java 17, Spring Boot, Spring Cloud, Hibernate/JPA, Envers, Spring Security, JWT, REST APIs, WebSocket, Kafka\nAI & Data: Google Gemini AI, Python, FastAPI, Sentence-BERT NLP, Web Speech API\nFrontend: React.js, Next.js, JavaScript (ES6+), Tailwind CSS, HTML5/CSS3, Bootstrap\nData & Cloud: MySQL, PostgreSQL, Redis, MongoDB, Docker, Git/GitHub, Maven, Postman, GCP",
    achievements:
      "1. Google Solution Challenge 2026 — Top 106 Shortlist (Build with AI, India) with DelayShield AI (85,000+ developers)\n2. HackXcelerate 2K26 (GDGoC, PIEMR) — Built VoiceTriage bilingual AI emergency triage\n3. Urjotsav 2K26 — Presented HireDrift+ NLP resume screening system",
    education:
      "B.Tech CSE — PIEMR, Indore (2023–2027) | SGPA: 7.96 · CGPA: 7.13\nClass XII — MP Board (2022) | 82.4%\nClass X — MP Board (2020) | 90.7%",
    contact:
      "Email:    govinddangi585@gmail.com\nPhone:    +91-7067624564\nGitHub:   https://github.com/govinddangi4564\nLinkedIn: https://www.linkedin.com/in/govinddangi4564/",
    ls: "about.txt  projects.json  skills.json  achievements.md  education.md  Govind_Dangi_Resume.pdf",
  };

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const runCommand = (cmdStr) => {
    const cmd = cmdStr.trim().toLowerCase();
    let next = [...history, { type: "input", text: `guest@govind:~$ ${cmdStr}` }];

    if (cmd === "clear") {
      next = [];
    } else if (cmd === "exit") {
      setInput("");
      onClose();
      return;
    } else if (cmd === "resume") {
      trackEvent("resume_open", { source: "terminal" });
      window.open("/Govind_Dangi_Resume.pdf", "_blank", "noopener,noreferrer");
      next.push({
        type: "output",
        text: "Opened /Govind_Dangi_Resume.pdf in a new tab.",
      });
    } else if (commands[cmd]) {
      next.push({ type: "output", text: commands[cmd] });
    } else if (cmd !== "") {
      next.push({
        type: "error",
        text: `command not found: ${cmd}. Type "help" for available commands.`,
      });
    }

    setHistory(next);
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
          className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Interactive terminal"
            className={`w-full ${
              expanded ? "max-w-4xl" : "max-w-2xl"
            } bg-[var(--modal-bg)] rounded-2xl overflow-hidden border border-[var(--border-strong)] shadow-2xl flex flex-col font-mono transition-all`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-surface-elevated border-b border-[var(--border)]">
              <div className="flex items-center gap-2 text-muted">
                <TerminalIcon size={15} className="text-accent" />
                <span className="text-xs font-bold text-text">
                  govind@portfolio ~ cli
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Minimize terminal"
                  className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-surface"
                  onClick={onClose}
                >
                  <Minus size={14} />
                </button>
                <button
                  type="button"
                  aria-label={expanded ? "Restore size" : "Expand terminal"}
                  className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-surface"
                  onClick={() => setExpanded((prev) => !prev)}
                >
                  <Square size={12} />
                </button>
                <button
                  type="button"
                  aria-label="Close terminal"
                  className="p-1.5 rounded-lg text-muted hover:text-rose-500 hover:bg-surface"
                  onClick={onClose}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-4 py-2 bg-surface border-b border-[var(--border)] overflow-x-auto no-scrollbar text-[0.68rem]">
              <span className="text-dimmed uppercase mr-1 shrink-0">Quick:</span>
              {COMMAND_LIST.map((btnCmd) => (
                <button
                  key={btnCmd}
                  type="button"
                  onClick={() => runCommand(btnCmd)}
                  className="px-2.5 py-0.5 rounded-full bg-surface-elevated border border-[var(--border)] text-accent hover:border-accent/50 transition-colors shrink-0 font-medium"
                >
                  {btnCmd}
                </button>
              ))}
            </div>

            <div
              className={`p-4 sm:p-5 ${
                expanded ? "h-[60vh]" : "h-[360px]"
              } overflow-y-auto text-[0.8rem] sm:text-[0.84rem] leading-relaxed cursor-text`}
              onClick={() => inputRef.current?.focus()}
            >
              {history.map((line, i) => (
                <div
                  key={i}
                  className={`mb-2 whitespace-pre-wrap break-words ${
                    line.type === "error"
                      ? "text-rose-500"
                      : line.type === "input"
                        ? "text-accent font-semibold"
                        : "text-text/90"
                  }`}
                >
                  {line.text}
                </div>
              ))}

              <div className="flex items-center gap-2 mt-3 pt-2 border-t border-[var(--border)]">
                <span className="text-accent-secondary font-bold shrink-0">
                  guest@govind:~$
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") runCommand(input);
                    if (e.key === "Escape") onClose();
                  }}
                  aria-label="Terminal command input"
                  className="flex-1 min-w-0 bg-transparent outline-none text-base sm:text-sm text-text font-mono"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
              <div ref={terminalEndRef} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
