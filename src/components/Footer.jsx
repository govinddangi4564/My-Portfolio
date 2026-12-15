import { FaGithub, FaLinkedin, FaTerminal } from "react-icons/fa";
import { FaThreads } from "react-icons/fa6";
import { FileText } from "lucide-react";
import { trackEvent } from "../utils/analytics";

export default function Footer({ onOpenTerminal }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-surface/80 backdrop-blur-md">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="text-center md:text-left">
          <span className="font-syne text-sm font-bold text-text tracking-tight">
            Govind <span className="text-accent">Dangi</span>
          </span>
          <p className="font-mono text-[0.68rem] text-dimmed mt-0.5">
            © {currentYear} · AI + Java Full Stack Developer · Indore, India
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { href: "https://github.com/govinddangi4564", icon: FaGithub, label: "GitHub" },
            { href: "https://www.linkedin.com/in/govinddangi4564/", icon: FaLinkedin, label: "LinkedIn" },
            { href: "https://www.threads.net/@govind_dangiii", icon: FaThreads, label: "Threads" },
            { href: "/Govind_Dangi_Resume.pdf", icon: FileText, label: "Resume PDF" },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer me"
              aria-label={item.label}
              onClick={() => {
                if (item.label === "Resume PDF") {
                  trackEvent("resume_open", { source: "footer" });
                }
              }}
              className="p-2.5 rounded-xl border border-[var(--border)] bg-surface-elevated text-muted hover:text-accent hover:border-accent/40 transition-colors"
            >
              <item.icon size={15} />
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenTerminal}
            aria-label="Open Terminal"
            title="Open Terminal (~)"
            className="p-2.5 rounded-xl border border-[var(--border)] bg-surface-elevated text-muted hover:text-accent hover:border-accent/40 transition-colors"
          >
            <FaTerminal size={15} />
          </button>
        </div>

        <a
          href="#hero"
          className="font-mono text-[0.68rem] uppercase tracking-wider text-muted hover:text-accent transition-colors"
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
