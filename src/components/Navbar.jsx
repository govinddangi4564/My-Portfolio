import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Sun,
  Moon,
  Terminal as TerminalIcon,
  Volume2,
  VolumeX,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { sound } from "../utils/sound";
import { trackEvent } from "../utils/analytics";

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Achievements", href: "#achievements" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar({
  theme,
  onToggleTheme,
  onOpenTerminal,
  onOpenCommandPalette,
  onOpenRecruiterModal,
  soundEnabled,
  onToggleSound,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);

      if (window.scrollY < 260) {
        setActiveSection("");
        return;
      }

      const sectionIds = [
        "about",
        "projects",
        "skills",
        "achievements",
        "education",
        "github",
        "contact",
      ];
      let current = "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 180 && rect.bottom >= 140) {
          current = id === "github" ? "education" : id;
          break;
        }
      }
      if (current) setActiveSection(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -48, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-5 pt-3 sm:pt-4"
    >
      <nav
        aria-label="Primary navigation"
        className={`nav-pill max-w-[1180px] mx-auto flex items-center justify-between gap-2 px-3 sm:px-5 py-2 transition-shadow duration-300 ${
          scrolled ? "shadow-xl" : ""
        }`}
      >
        {/* Brand + Availability Button */}
        <div className="flex min-w-0 items-center gap-2.5">
          <a
            href="#"
            onClick={() => {
              sound.playClick();
              setMobileOpen(false);
            }}
            className="flex items-center gap-2 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
            aria-label="Govind Dangi Home"
          >
            <div className="w-8 h-8 rounded-xl bg-accent-soft border border-accent/30 flex items-center justify-center font-mono text-xs font-bold text-accent group-hover:scale-105 transition-transform">
              GD
            </div>
            <span className="sm:inline lg:hidden xl:inline font-mono text-[0.82rem] font-semibold text-text tracking-tight">
              govind<span className="text-accent">.dev</span>
            </span>
          </a>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenRecruiterModal();
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-secondary/10 border border-accent-secondary/35 text-accent-secondary font-mono text-[0.64rem] font-semibold hover:bg-accent-secondary/20 transition-colors shrink-0 whitespace-nowrap"
            title="Open Recruiter Quick Scorecard"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent-secondary animate-pulse shrink-0" />
            <span className="xl:hidden">Recruiters</span>
            <span className="hidden xl:inline">Open to SDE Roles</span>
          </button>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-0.5 bg-surface-elevated/80 p-1 rounded-full border border-[var(--border)]">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.slice(1);
            return (
              <a
                key={link.label}
                href={link.href}
                onClick={() => sound.playClick()}
                className={`relative font-mono text-[0.68rem] xl:text-[0.7rem] uppercase tracking-wider px-2.5 xl:px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                  isActive
                    ? "text-text font-semibold"
                    : "text-muted hover:text-text"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full bg-surface border border-[var(--border-strong)] shadow-sm -z-10"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenCommandPalette();
            }}
            className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full border border-[var(--border)] bg-surface-elevated/80 text-muted hover:text-text hover:border-[var(--border-strong)] transition-colors font-mono text-[0.68rem]"
            aria-label="Open command palette"
            title="Command Palette (Ctrl + K)"
          >
            <Search size={13} />
            <kbd className="hidden md:inline text-[0.58rem] px-1 rounded bg-bg text-dimmed border border-[var(--border)]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="hidden xl:inline-flex items-center justify-center w-8 h-8 rounded-full border border-[var(--border)] bg-surface-elevated/80 text-muted hover:text-text hover:border-[var(--border-strong)] transition-colors"
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            title={soundEnabled ? "Audio feedback on" : "Audio feedback muted"}
          >
            {soundEnabled ? (
              <Volume2 size={13} className="text-accent" />
            ) : (
              <VolumeX size={13} />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onToggleTheme();
            }}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] bg-surface-elevated/80 text-muted hover:text-text hover:border-[var(--border-strong)] transition-colors"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenTerminal();
            }}
            className="hidden lg:inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-[var(--border)] bg-surface-elevated/80 text-muted hover:text-text hover:border-accent/40 font-mono text-[0.68rem] uppercase transition-colors"
            title="Open terminal (~)"
          >
            <TerminalIcon size={12} />
            <span>CLI</span>
          </button>

          <a
            href="/Govind_Dangi_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              sound.playClick();
              trackEvent("resume_open", { source: "navbar" });
            }}
            className="hidden md:inline-flex items-center gap-1 h-8 px-3.5 rounded-full cta-primary font-mono text-[0.7rem] font-semibold uppercase tracking-wide"
          >
            <span>Resume</span>
            <ArrowUpRight size={13} />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] bg-surface-elevated/80 text-text hover:border-[var(--border-strong)] transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden max-w-[1180px] mx-auto mt-2 rounded-2xl bg-surface border border-[var(--border-strong)] shadow-2xl overflow-hidden"
          >
            <div className="p-4 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMobileOpen(false);
                  onOpenRecruiterModal();
                }}
                className="mb-2 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-accent-soft border border-accent/25 text-accent font-mono text-[0.72rem] font-semibold"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent-secondary animate-pulse" />
                <span>Recruiter Quick Scorecard</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => {
                      sound.playClick();
                      setMobileOpen(false);
                    }}
                    className="font-mono text-[0.76rem] uppercase tracking-wider text-muted hover:text-text hover:bg-surface-elevated border border-transparent hover:border-[var(--border)] rounded-xl min-h-[42px] flex items-center justify-center px-3 transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="mt-3 pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenCommandPalette();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-surface-elevated font-mono text-[0.7rem] text-muted hover:text-text"
                  >
                    <Search size={13} /> Search
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenTerminal();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-surface-elevated font-mono text-[0.7rem] text-muted hover:text-text"
                  >
                    <TerminalIcon size={13} /> CLI
                  </button>
                  <button
                    type="button"
                    onClick={onToggleSound}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border)] bg-surface-elevated text-muted hover:text-text"
                    aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
                  >
                    {soundEnabled ? <Volume2 size={14} className="text-accent" /> : <VolumeX size={14} />}
                  </button>
                </div>

                <a
                  href="/Govind_Dangi_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackEvent("resume_open", { source: "navbar_mobile" });
                    setMobileOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl cta-primary font-mono text-[0.72rem] font-semibold uppercase"
                >
                  <span>Resume</span>
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
