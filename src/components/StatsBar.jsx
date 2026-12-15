import { motion } from "framer-motion";
import { Award, Cpu, Layers, GraduationCap } from "lucide-react";
import { projects } from "../data/projects";

const highlights = [
  {
    value: "Top 106",
    label: "Solution Challenge 2026",
    sub: "Out of 85,000+ developers (India)",
    icon: Award,
    accent: "text-accent-secondary",
  },
  {
    value: `${projects.length}`,
    label: "Projects Shipped",
    sub: "Java, Microservices, React & AI",
    icon: Cpu,
    accent: "text-accent",
  },
  {
    value: "Spring Cloud",
    label: "Distributed Systems",
    sub: "Eureka, Gateway, Kafka & Redis",
    icon: Layers,
    accent: "text-accent",
  },
  {
    value: "2027",
    label: "B.Tech CSE · PIEMR",
    sub: "CGPA 7.13 · SGPA 7.96",
    icon: GraduationCap,
    accent: "text-accent-secondary",
  },
];

export default function StatsBar() {
  return (
    <motion.section
      aria-label="Key highlights"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className="max-w-[1180px] mx-auto px-4 sm:px-6 mb-8 sm:mb-12 relative z-10"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {highlights.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="surface-card surface-card-interactive rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3 min-w-0"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-[0.6rem] sm:text-[0.68rem] uppercase tracking-wider text-dimmed font-medium leading-tight">
                {item.label}
              </span>
              <item.icon size={15} className={`${item.accent} shrink-0 mt-0.5`} />
            </div>

            <div>
              <div className="font-syne text-lg sm:text-2xl lg:text-[1.75rem] font-extrabold text-text tracking-tight leading-tight">
                {item.value}
              </div>
              <p className="font-body text-[0.7rem] sm:text-[0.78rem] text-muted mt-1 leading-snug">
                {item.sub}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
