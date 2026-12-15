import { motion } from "framer-motion";
import { Award, Trophy, Presentation, Cloud, GitBranch } from "lucide-react";

const achievements = [
  {
    badge: "National Shortlist · 2026",
    title: "Google Solution Challenge 2026 — Top 106",
    subtitle: "Build with AI, India",
    desc: "DelayShield AI — an intelligent logistics decision platform built with React, Node.js, Gemini AI, and MongoDB — was shortlisted among the Top 106 teams out of 85,000+ student developers and 6,700+ prototype submissions nationwide.",
    icon: Trophy,
    accent: "text-accent-secondary bg-emerald-500/10 border-emerald-500/30",
  },
  {
    badge: "Hackathon · 2026",
    title: "HackXcelerate 2K26 — GDGoC, PIEMR",
    subtitle: "VoiceTriage (Emergency Triage AI)",
    desc: "Built VoiceTriage, a voice-first emergency triage system using React, Node.js, Google Gemini AI, and Web Speech API with bilingual Hindi and English support.",
    icon: Award,
    accent: "text-accent bg-accent-soft border-accent/30",
  },
  {
    badge: "Technical Exhibition · 2026",
    title: "Urjotsav 2K26 — PIEMR Annual Exhibition",
    subtitle: "HireDrift+ NLP Resume Screening",
    desc: "Presented the HireDrift+ NLP-based resume screening system demonstrating semantic candidate matching and scoring workflows to faculty and peers.",
    icon: Presentation,
    accent: "text-accent bg-accent-soft border-accent/30",
  },
];

const training = [
  {
    title: "Google Cloud Platform (GCP) Codelabs",
    period: "Hands-On Training",
    desc: "Practical workshops covering AI applications, Google Cloud tools, and YouTube API integration using modern cloud development practices.",
    icon: Cloud,
  },
  {
    title: "Git & GitHub Collaborative Workshop",
    period: "Version Control Training",
    desc: "Hands-on practice with branching strategies, clean commits, pull requests, code reviews, and team collaboration workflows.",
    icon: GitBranch,
  },
];

export default function Achievements() {
  return (
    <section id="achievements" className="section-container relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="section-eyebrow mb-2">
          <span className="w-2 h-2 rounded-full bg-accent-secondary" />
          <span>04. Recognition &amp; Training</span>
        </div>
        <h2 className="section-heading">Achievements, Hackathons &amp; Workshops</h2>
        <p className="font-body text-[0.95rem] sm:text-[1.02rem] text-muted mt-2 max-w-2xl leading-relaxed">
          Verified competition milestones, technical exhibitions, and hands-on
          engineering workshops.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 mb-6">
        {achievements.map((item, i) => (
          <motion.article
            key={item.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="surface-card surface-card-interactive rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}
                >
                  <item.icon size={18} />
                </div>
                <span className="font-mono text-[0.6rem] sm:text-[0.62rem] uppercase tracking-wider px-2.5 py-1 rounded-lg sm:rounded-full bg-surface-elevated border border-[var(--border)] text-muted font-semibold text-right leading-tight">
                  {item.badge}
                </span>
              </div>

              <h3 className="font-syne text-[1.05rem] sm:text-[1.12rem] font-bold text-text leading-snug">
                {item.title}
              </h3>
              <p className="font-mono text-[0.7rem] text-accent mt-1 mb-2.5">
                {item.subtitle}
              </p>
              <p className="font-body text-[0.84rem] sm:text-[0.88rem] text-muted leading-relaxed">
                {item.desc}
              </p>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Training & Technical Workshops */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {training.map((w, i) => (
          <motion.div
            key={w.title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="surface-card rounded-2xl p-5 flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-[var(--border)] flex items-center justify-center text-accent shrink-0">
              <w.icon size={18} />
            </div>
            <div>
              <span className="font-mono text-[0.62rem] uppercase tracking-wider text-dimmed font-semibold">
                {w.period}
              </span>
              <h3 className="font-syne text-[0.98rem] font-bold text-text mt-0.5">
                {w.title}
              </h3>
              <p className="font-body text-[0.82rem] text-muted leading-relaxed mt-1">
                {w.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
