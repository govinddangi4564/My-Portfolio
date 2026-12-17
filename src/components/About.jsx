import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Database,
  Layers,
  CheckCircle2,
  Server,
  BrainCircuit,
} from "lucide-react";

const principles = [
  {
    id: "backend",
    shortLabel: "Backend",
    title: "Java & Microservices Core",
    icon: Server,
    desc: "Designing modular REST APIs and event-driven services with Java 17+, Spring Boot, Spring Cloud (Eureka, API Gateway, Config Server), and Hibernate/JPA.",
    points: ["Spring Boot & REST", "Eureka & API Gateway", "Optimistic Locking & Envers"],
  },
  {
    id: "ai",
    shortLabel: "AI & NLP",
    title: "Applied AI & NLP Integration",
    icon: BrainCircuit,
    desc: "Connecting full-stack applications with LLM reasoning, semantic search, and multimodal workflows using Google Gemini AI, FastAPI, Sentence-BERT, and Web Speech API.",
    points: ["Google Gemini Pipelines", "Sentence-BERT Matching", "Bilingual Voice Interfaces"],
  },
  {
    id: "database",
    shortLabel: "Data",
    title: "ACID Persistence & Caching",
    icon: Database,
    desc: "Structuring normalized relational schemas in MySQL and PostgreSQL alongside Redis caching, H2 testing, and explicit transactional boundaries.",
    points: ["MySQL & PostgreSQL", "JDBC / JPA Transactions", "Redis Rate Limiting & Cache"],
  },
  {
    id: "security",
    shortLabel: "Security",
    title: "Authentication & Guard Rails",
    icon: ShieldCheck,
    desc: "Protecting APIs with BCrypt password hashing, stateless JWT tokens, rotating HttpOnly refresh cookies, OTP-based 2FA, and role-based access control.",
    points: ["Spring Security & JWT", "OTP-Based 2FA Flows", "Role-Based Access Control"],
  },
];

const archPipeline = [
  {
    step: "01",
    title: "Client Layer",
    tech: "React.js · Vite · Tailwind CSS",
    desc: "Accessible responsive UIs consuming typed REST & WebSocket streams.",
  },
  {
    step: "02",
    title: "API & Auth Edge",
    tech: "API Gateway · JWT · 2FA",
    desc: "Route forwarding, CORS policy, rate limiting, and stateless token checks.",
  },
  {
    step: "03",
    title: "Service & AI Tier",
    tech: "Spring Boot · Gemini · FastAPI",
    desc: "Domain logic, event messaging (Kafka), and semantic AI orchestration.",
  },
  {
    step: "04",
    title: "Persistence Tier",
    tech: "MySQL · PostgreSQL · Redis",
    desc: "ACID transactions, audit revisions (Envers), and low-latency caching.",
  },
];

export default function About() {
  const [activePrinciple, setActivePrinciple] = useState("backend");
  const currentPrinciple =
    principles.find((p) => p.id === activePrinciple) || principles[0];

  return (
    <section id="about" className="section-container relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
      >
        <div className="section-eyebrow mb-2">
          <span className="w-2 h-2 rounded-full bg-accent" />
          <span>01. About Me</span>
        </div>
        <h2 className="section-heading">Engineering Systems That Hold Up</h2>
      </motion.div>

      <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8 lg:gap-12 items-start mb-10 sm:mb-12">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="relative w-full max-w-[260px] aspect-[4/5] mx-auto md:mx-0 rounded-2xl border border-[var(--border-strong)] bg-surface overflow-hidden shadow-lg group"
        >
          <img
            src="/profile.jpg"
            alt="Govind Dangi"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-black/65 backdrop-blur-md border border-white/15 px-3 py-2">
            <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-[0.62rem] font-semibold">
              <CheckCircle2 size={11} />
              <span>B.Tech CSE · 2023–2027</span>
            </div>
            <div className="text-white font-syne text-sm font-bold mt-0.5">
              Govind Dangi
            </div>
          </div>
        </motion.div>

        {/* Narrative + Specialization Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="flex flex-col gap-6"
        >
          <div className="font-body text-[0.96rem] sm:text-[1.04rem] text-muted leading-relaxed space-y-3.5 max-w-2xl">
            <p className="text-text text-[1.02rem] sm:text-[1.1rem] font-medium leading-relaxed">
              I&apos;m Govind Dangi, an AI + Java Full Stack Developer pursuing B.Tech
              in Computer Science &amp; Engineering at PIEMR, Indore.
            </p>
            <p>
              I enjoy taking products from schema design and backend architecture to
              clean, responsive user interfaces — whether building distributed Spring
              Cloud microservices, securing APIs with JWT and 2FA, or integrating
              Google Gemini and NLP pipelines for real-world decision workflows.
            </p>
          </div>

          {/* Core Specializations Switcher */}
          <div className="pt-4 border-t border-[var(--border)]">
            <span className="font-mono text-[0.68rem] uppercase tracking-wider text-dimmed block mb-3 font-semibold">
              Core Engineering Focus
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {principles.map((p) => {
                const isSelected = activePrinciple === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePrinciple(p.id)}
                    className={`px-3 py-2.5 rounded-xl font-mono text-[0.72rem] font-semibold transition-all flex items-center justify-center gap-1.5 border ${
                      isSelected
                        ? "cta-primary border-transparent shadow-sm"
                        : "bg-surface border-[var(--border)] text-muted hover:text-text hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <p.icon size={13} />
                    <span>{p.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 p-4 sm:p-5 rounded-2xl surface-card flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <currentPrinciple.icon size={16} className="text-accent" />
                <h3 className="font-syne text-[0.95rem] sm:text-base font-bold text-text">
                  {currentPrinciple.title}
                </h3>
              </div>
              <p className="font-body text-[0.86rem] sm:text-[0.9rem] text-muted leading-relaxed">
                {currentPrinciple.desc}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {currentPrinciple.points.map((pt) => (
                  <span
                    key={pt}
                    className="font-mono text-[0.64rem] px-2.5 py-1 rounded-md bg-surface-elevated border border-[var(--border)] text-text"
                  >
                    {pt}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 4-Tier Delivery Pipeline */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45 }}
        className="surface-card rounded-2xl p-5 sm:p-7"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <Layers size={17} className="text-accent" />
            <h3 className="font-syne text-base sm:text-lg font-bold text-text">
              Standard Full-Stack Architecture
            </h3>
          </div>
          <span className="accent-badge self-start">4-Tier Blueprint</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {archPipeline.map((node, i) => (
            <div
              key={node.step}
              className="p-4 rounded-xl bg-surface-elevated/75 border border-[var(--border)] hover:border-accent/40 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[0.65rem] font-bold text-accent">
                  STEP {node.step}
                </span>
                {i < archPipeline.length - 1 && (
                  <span className="hidden lg:inline font-mono text-xs text-dimmed">
                    →
                  </span>
                )}
              </div>
              <h4 className="font-syne text-[0.95rem] font-bold text-text">
                {node.title}
              </h4>
              <div className="font-mono text-[0.68rem] text-muted mt-0.5 mb-2">
                {node.tech}
              </div>
              <p className="font-body text-[0.78rem] text-muted leading-relaxed">
                {node.desc}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
