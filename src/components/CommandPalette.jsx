import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Code2,
  FolderGit2,
  Cpu,
  Mail,
  FileText,
  Terminal,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Trophy,
  GraduationCap,
  Command,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import { projects } from "../data/projects";
import { profile } from "../data/profile";
import { sound } from "../utils/sound";
import { trackEvent } from "../utils/analytics";

function navigateHash(hash) {
  window.location.assign(hash);
}

function PaletteInner({
  onClose,
  onToggleTheme,
  theme,
  onOpenTerminal,
  onOpenAssistant,
  soundEnabled,
  onToggleSound,
}) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const id = setTimeout(() => inputRef.current?.focus(), 40);
    return () => clearTimeout(id);
  }, []);

  const actions = useMemo(
    () => [
      {
        id: "projects",
        title: "Explore Featured Projects",
        subtitle: "Java Spring Cloud microservices, AI platforms & web apps",
        icon: FolderGit2,
        category: "Navigation",
        badge: `${projects.length} Systems`,
        onSelect: () => {
          navigateHash("#projects");
          onClose();
        },
      },
      {
        id: "about",
        title: "About & Architecture Blueprint",
        subtitle: "Engineering philosophy & 4-tier full-stack stack",
        icon: Code2,
        category: "Navigation",
        onSelect: () => {
          navigateHash("#about");
          onClose();
        },
      },
      {
        id: "skills",
        title: "Technical Skills Matrix",
        subtitle: "Java, Spring Boot, AI/Gemini, React, Databases & DevOps",
        icon: Cpu,
        category: "Navigation",
        onSelect: () => {
          navigateHash("#skills");
          onClose();
        },
      },
      {
        id: "achievements",
        title: "Achievements & Hackathons",
        subtitle: "Google Solution Challenge Top 106, HackXcelerate, Urjotsav",
        icon: Trophy,
        category: "Navigation",
        onSelect: () => {
          navigateHash("#achievements");
          onClose();
        },
      },
      {
        id: "education",
        title: "Education & Academic Background",
        subtitle: "B.Tech CSE · PIEMR Indore (2023–2027)",
        icon: GraduationCap,
        category: "Navigation",
        onSelect: () => {
          navigateHash("#education");
          onClose();
        },
      },
      {
        id: "all-projects",
        title: "Open Full Project Archive",
        subtitle: "Search and filter every repository",
        icon: FolderGit2,
        category: "Archive",
        onSelect: () => {
          navigateHash("#all-projects");
          onClose();
        },
      },
      {
        id: "resume",
        title: "Open Resume PDF",
        subtitle: "Govind_Dangi_Resume.pdf",
        icon: FileText,
        category: "Documents",
        badge: "PDF",
        onSelect: () => {
          trackEvent("resume_open", { source: "command_palette" });
          window.open("/Govind_Dangi_Resume.pdf", "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "email",
        title: "Copy Email Address",
        subtitle: "govinddangi585@gmail.com",
        icon: Mail,
        category: "Contact",
        badge: copiedEmail ? "Copied!" : "Copy",
        onSelect: () => {
          navigator.clipboard.writeText("govinddangi585@gmail.com");
          trackEvent("email_copy", { source: "command_palette" });
          setCopiedEmail(true);
          sound.playSuccess();
          setTimeout(() => onClose(), 600);
        },
      },
      {
        id: "assistant",
        title: "Ask AI About Govind",
        subtitle: "Live Gemini assistant grounded in projects & resume",
        icon: Sparkles,
        category: "Tools",
        badge: "AI",
        onSelect: () => {
          onClose();
          setTimeout(() => onOpenAssistant?.(), 100);
        },
      },
      {
        id: "whatsapp",
        title: "Message on WhatsApp",
        subtitle: "Direct pre-filled recruiter message",
        icon: MessageCircle,
        category: "Contact",
        onSelect: () => {
          trackEvent("whatsapp_click", { source: "command_palette" });
          window.open(profile.whatsappHref, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "terminal",
        title: "Launch Interactive CLI Terminal",
        subtitle: "Keyboard shortcut: ` or ~",
        icon: Terminal,
        category: "Tools",
        onSelect: () => {
          onClose();
          setTimeout(onOpenTerminal, 120);
        },
      },
      {
        id: "theme",
        title: `Switch to ${theme === "dark" ? "Light" : "Dark"} Theme`,
        subtitle: "Toggle color scheme",
        icon: theme === "dark" ? Sun : Moon,
        category: "Preferences",
        onSelect: () => onToggleTheme(),
      },
      {
        id: "sound",
        title: `${soundEnabled ? "Mute" : "Enable"} Audio Feedback`,
        subtitle: "Subtle Web Audio UI clicks",
        icon: soundEnabled ? Volume2 : VolumeX,
        category: "Preferences",
        onSelect: () => onToggleSound(),
      },
    ],
    [copiedEmail, onClose, onOpenAssistant, onOpenTerminal, onToggleSound, onToggleTheme, soundEnabled, theme]
  );

  const filtered = actions.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.subtitle.toLowerCase().includes(query.toLowerCase()) ||
      a.category.toLowerCase().includes(query.toLowerCase())
  );

  const safeIndex =
    filtered.length > 0 ? Math.min(selectedIndex, filtered.length - 1) : 0;

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown" && filtered.length) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filtered.length);
      sound.playHover();
    } else if (e.key === "ArrowUp" && filtered.length) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      sound.playHover();
    } else if (e.key === "Enter" && filtered[safeIndex]) {
      e.preventDefault();
      sound.playClick();
      filtered[safeIndex].onSelect();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -10 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      data-lenis-prevent
      className="w-full max-w-xl bg-[var(--modal-bg)] rounded-2xl border border-[var(--border-strong)] shadow-2xl overflow-hidden flex flex-col"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)] bg-surface-elevated">
        <Search size={17} className="text-accent shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          placeholder="Search sections, projects, or commands..."
          className="w-full bg-transparent outline-none text-base sm:text-sm text-text placeholder:text-dimmed font-mono"
        />
        <kbd className="text-[0.6rem] uppercase tracking-wider px-2 py-0.5 rounded bg-surface border border-[var(--border)] text-dimmed shrink-0 font-mono">
          ESC
        </kbd>
      </div>

      <div className="max-h-[360px] overflow-y-auto p-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-muted text-xs font-mono">
            No matching command for &ldquo;{query}&rdquo;
          </div>
        ) : (
          filtered.map((item, idx) => {
            const isSelected = safeIndex === idx;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  item.onSelect();
                }}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full flex items-center justify-between p-2.5 sm:p-3 rounded-xl text-left transition-colors border ${
                  isSelected
                    ? "bg-accent-soft border-accent/40 text-text"
                    : "bg-transparent border-transparent text-muted hover:bg-surface-elevated"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2 rounded-lg shrink-0 ${
                      isSelected
                        ? "bg-accent text-on-accent"
                        : "bg-surface-elevated text-muted"
                    }`}
                  >
                    <Icon size={15} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-syne text-sm font-bold text-text truncate">
                        {item.title}
                      </span>
                      <span className="font-mono text-[0.58rem] uppercase px-1.5 py-0.5 rounded bg-surface text-dimmed shrink-0">
                        {item.category}
                      </span>
                    </div>
                    <span className="font-mono text-[0.66rem] text-muted block truncate">
                      {item.subtitle}
                    </span>
                  </div>
                </div>
                {item.badge && (
                  <span className="font-mono text-[0.62rem] px-2 py-0.5 rounded-full bg-surface border border-[var(--border)] text-accent shrink-0 ml-2">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-[var(--border)] bg-surface-elevated flex items-center justify-between font-mono text-[0.64rem] text-dimmed">
        <div className="flex items-center gap-3">
          <span>↑↓ Move</span>
          <span>↵ Select</span>
          <span>ESC Close</span>
        </div>
        <span className="inline-flex items-center gap-1 text-accent font-semibold">
          <Command size={11} /> Command Palette
        </span>
      </div>
    </motion.div>
  );
}

export default function CommandPalette(props) {
  const { isOpen, onClose } = props;
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[1000] flex items-start justify-center pt-[12vh] px-4 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        >
          <PaletteInner {...props} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
