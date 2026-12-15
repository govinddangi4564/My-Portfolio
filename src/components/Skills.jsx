import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { skillTabs } from "../data/skills";
import TiltCard from "./TiltCard";
import {
  Server,
  BrainCircuit,
  Globe,
  Database,
  CheckCircle2,
} from "lucide-react";

const tabKeys = [
  { key: "backend", label: "Backend & Microservices", shortLabel: "Backend", icon: Server },
  { key: "ai", label: "AI & Integration", shortLabel: "AI & NLP", icon: BrainCircuit },
  { key: "frontend", label: "Frontend & UI", shortLabel: "Frontend", icon: Globe },
  { key: "devops", label: "Data, Cloud & DevOps", shortLabel: "Data & Cloud", icon: Database },
];

export default function Skills() {
  const [active, setActive] = useState("backend");

  return (
    <section id="skills" className="section-container relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="section-eyebrow mb-2">
          <span className="w-2 h-2 rounded-full bg-accent" />
          <span>03. Technical Skills</span>
        </div>
        <h2 className="section-heading">Skills &amp; Engineering Stack</h2>
        <p className="font-body text-[0.95rem] sm:text-[1.02rem] text-muted mt-2 max-w-2xl leading-relaxed">
          Grouped across distributed Java backends, applied AI integration, modern
          React frontends, and relational / cloud infrastructure.
        </p>
      </motion.div>

      {/* Category Tabs — 2x2 grid on phones, inline row on sm+ */}
      <div
        role="tablist"
        aria-label="Skill categories"
        className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 mb-6 sm:mb-8"
      >
        {tabKeys.map((tab) => {
          const isSelected = active === tab.key;
          const count = skillTabs[tab.key]?.length || 0;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(tab.key)}
              type="button"
              className={`relative inline-flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 rounded-xl px-3 sm:px-4 min-h-[42px] py-2 font-mono text-[0.7rem] sm:text-[0.76rem] font-semibold transition-colors border min-w-0 ${
                isSelected
                  ? "cta-primary border-transparent shadow-sm"
                  : "bg-surface border-[var(--border)] text-muted hover:text-text hover:border-[var(--border-strong)]"
              }`}
            >
              <tab.icon size={14} className="shrink-0" />
              <span className="sm:hidden truncate">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              <span
                className={`text-[0.6rem] sm:text-[0.62rem] px-1.5 py-0.5 rounded-full shrink-0 ${
                  isSelected
                    ? "bg-black/15 text-current"
                    : "bg-surface-elevated text-dimmed"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Skills Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          role="tabpanel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4"
        >
          {skillTabs[active].map((skill) => (
            <TiltCard
              key={skill.name}
              hoverY={-3}
              className="surface-card surface-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-11 h-11 rounded-xl bg-surface-elevated border border-[var(--border)] flex items-center justify-center text-2xl shrink-0">
                  {skill.icon}
                </span>
                <div className="min-w-0">
                  <h3 className="font-syne text-[0.98rem] font-bold text-text leading-snug">
                    {skill.name}
                  </h3>
                  <span className="font-mono text-[0.62rem] uppercase tracking-wider text-accent font-semibold block mt-0.5">
                    {skill.tier}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex items-start gap-2">
                <CheckCircle2
                  size={13}
                  className="text-accent-secondary shrink-0 mt-0.5"
                />
                <span className="font-body text-[0.78rem] sm:text-[0.82rem] text-muted leading-snug">
                  {skill.usedIn}
                </span>
              </div>
            </TiltCard>
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
