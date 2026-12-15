import { motion } from "framer-motion";
import { GraduationCap, Award, Calendar, CheckCircle2 } from "lucide-react";

const education = [
  {
    date: "2023 — 2027",
    score: "SGPA: 7.96 · CGPA: 7.13",
    title: "B.Tech in Computer Science & Engineering",
    institution: "Prestige Institute of Engineering Management & Research (PIEMR), Indore",
    coursework: [
      "Data Structures & Algorithms",
      "OOP (Java)",
      "DBMS & SQL",
      "Operating Systems & Networks",
    ],
    icon: GraduationCap,
  },
  {
    date: "2022",
    score: "82.4% Aggregate",
    title: "Higher Secondary Certificate (Class XII · MP Board)",
    institution: "Saraswati Shishu Mandir Higher Secondary School",
    coursework: ["Physics, Chemistry & Mathematics (PCM)", "Analytical Problem Solving"],
    icon: Award,
  },
  {
    date: "2020",
    score: "90.7% Aggregate",
    title: "Secondary School Certificate (Class X · MP Board)",
    institution: "Saraswati Shishu Mandir High School",
    coursework: ["Academic Merit Distinction", "Mathematics & Science Focus"],
    icon: Award,
  },
];

export default function Timeline() {
  return (
    <section id="education" className="section-container relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="section-eyebrow mb-2">
          <span className="w-2 h-2 rounded-full bg-accent" />
          <span>05. Education</span>
        </div>
        <h2 className="section-heading">Academic Background</h2>
      </motion.div>

      <div className="relative pl-6 sm:pl-8 border-l border-[var(--border-strong)] space-y-5">
        {education.map((item, i) => (
          <motion.article
            key={item.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: i * 0.06 }}
            className="relative surface-card surface-card-interactive rounded-2xl p-4 sm:p-6 min-w-0"
          >
            <span className="absolute -left-[31px] sm:-left-[39px] top-6 w-3 h-3 rounded-full bg-accent ring-4 ring-bg" />

            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] text-muted">
                <Calendar size={13} className="text-accent" />
                <span>{item.date}</span>
              </div>
              <span className="accent-badge">{item.score}</span>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-surface-elevated border border-[var(--border)] flex items-center justify-center text-accent shrink-0 mt-0.5">
                <item.icon size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="font-syne text-base sm:text-lg font-bold text-text leading-snug">
                  {item.title}
                </h3>
                <p className="font-body text-sm text-muted mt-0.5">
                  {item.institution}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-[var(--border)]">
              {item.coursework.map((cw) => (
                <span
                  key={cw}
                  className="inline-flex items-center gap-1 font-mono text-[0.64rem] px-2.5 py-1 rounded-md bg-surface-elevated border border-[var(--border)] text-muted"
                >
                  <CheckCircle2 size={10} className="text-accent-secondary" />
                  {cw}
                </span>
              ))}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
