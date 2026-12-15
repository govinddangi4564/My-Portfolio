import { useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  Download,
  Copy,
  Check,
  MapPin,
  Cpu,
  Layers,
  Award,
  FlaskConical,
} from "lucide-react";
import {
  FaJava,
  FaReact,
  FaGithub,
  FaLinkedin,
  FaPython,
  FaDocker,
  FaGitAlt,
} from "react-icons/fa";
import { FaThreads } from "react-icons/fa6";
import {
  SiSpringboot,
  SiPostgresql,
  SiGooglegemini,
  SiHibernate,
  SiApachekafka,
  SiPostman,
  SiMysql,
  SiRedis,
  SiJsonwebtokens,
} from "react-icons/si";
import { TbApi } from "react-icons/tb";
import { trackEvent } from "../utils/analytics";

const HeroCanvas = lazy(() => import("./HeroCanvas"));

const ROLES = [
  "AI + Java Full Stack Developer",
  "Spring Boot & Microservices Engineer",
  "REST API & Database Architect",
  "React & LLM Integration Developer",
];

const coreStack = [
  { name: "Java 17", icon: FaJava, color: "text-[#e76f51]" },
  { name: "Spring Boot", icon: SiSpringboot, color: "text-[#6DB33F]" },
  { name: "React.js", icon: FaReact, color: "text-[#61DAFB]" },
  { name: "PostgreSQL", icon: SiPostgresql, color: "text-[#336791]" },
  { name: "Gemini AI", icon: SiGooglegemini, color: "text-accent" },
];

const mobileOrbitSkills = [
  { name: "Java", Icon: FaJava, color: "text-[#e76f51]" },
  { name: "Spring", Icon: SiSpringboot, color: "text-[#6DB33F]" },
  { name: "Hibernate", Icon: SiHibernate, color: "text-[#b5a642]" },
  { name: "APIs", Icon: TbApi, color: "text-sky-400" },
  { name: "MySQL", Icon: SiMysql, color: "text-[#4479A1]" },
  { name: "Postgres", Icon: SiPostgresql, color: "text-[#336791]" },
  { name: "React", Icon: FaReact, color: "text-[#61DAFB]" },
  { name: "Gemini AI", Icon: SiGooglegemini, color: "text-accent" },
  { name: "Kafka", Icon: SiApachekafka, color: "text-text" },
  { name: "Redis", Icon: SiRedis, color: "text-[#dc382d]" },
  { name: "JWT", Icon: SiJsonwebtokens, color: "text-violet-400" },
  { name: "Docker", Icon: FaDocker, color: "text-[#2496ed]" },
  { name: "Postman", Icon: SiPostman, color: "text-[#ff6c37]" },
  { name: "JUnit", Icon: FlaskConical, color: "text-blue-400" },
  { name: "Git", Icon: FaGitAlt, color: "text-[#f05032]" },
  { name: "Python", Icon: FaPython, color: "text-amber-400" },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

function HeroCoreFallback() {
  return (
    <div className="relative w-full rounded-3xl border border-[var(--border)] bg-surface/85 overflow-hidden p-4 sm:p-6 flex flex-col items-center gap-5 shadow-lg">
      <div className="absolute inset-0 ambient-spotlight opacity-80 pointer-events-none" />

      {/* Compact Orbital Emblem */}
      <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center shrink-0">
        <div className="absolute inset-0 rounded-full border border-accent/25 animate-spin-slow" />
        <div className="absolute inset-4 rounded-full border border-dashed border-accent-secondary/30" />
        <div className="absolute inset-9 rounded-full bg-accent-soft border border-accent/35 flex flex-col items-center justify-center text-center px-2 shadow-md">
          <Cpu size={24} className="text-accent mb-1" />
          <span className="font-syne text-xs sm:text-sm font-bold text-text leading-tight">
            AI + Java
          </span>
          <span className="font-mono text-[0.55rem] uppercase tracking-wider text-muted mt-0.5 leading-tight">
            Systems Core
          </span>
        </div>

        <span className="absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-surface border border-[var(--border-strong)] font-mono text-[0.6rem] font-semibold text-text inline-flex items-center gap-1 shadow-sm">
          <Layers size={10} className="text-accent shrink-0" /> Spring Cloud
        </span>
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-surface border border-[var(--border-strong)] font-mono text-[0.6rem] font-semibold text-text inline-flex items-center gap-1 shadow-sm">
          <Award size={10} className="text-accent-secondary shrink-0" /> Top 106 AI
        </span>
      </div>

      {/* Crisp Zero-Overlap 4x4 Skill Tile Grid (All 16 Skills) */}
      <div className="relative w-full grid grid-cols-4 gap-2">
        {mobileOrbitSkills.map(({ name, Icon, color }) => (
          <div
            key={name}
            className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-surface-elevated/90 border border-[var(--border)] min-w-0"
          >
            <Icon size={17} className={`${color} shrink-0`} />
            <span className="font-mono text-[0.58rem] font-semibold text-muted truncate max-w-full leading-none">
              {name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero({
  theme,
  lightVisuals = false,
  disable3D = false,
  onOpenRecruiterModal,
}) {
  const [copied, setCopied] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const copyEmail = () => {
    navigator.clipboard.writeText("govinddangi585@gmail.com");
    trackEvent("email_copy", { source: "hero" });
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <section
      id="hero"
      className="relative pt-24 sm:pt-28 pb-8 sm:pb-14 overflow-x-clip"
    >
      <div className="max-w-[1180px] w-full mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 sm:gap-10 lg:gap-12 items-center relative z-10">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-4 sm:gap-6 text-left min-w-0">
          {/* Status Pill — clickable Recruiter Quick Scorecard entry point */}
          <motion.div {...fadeUp(0.05)} className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenRecruiterModal}
              className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-accent-secondary/35 hover:border-accent-secondary/70 font-mono text-[0.65rem] sm:text-[0.74rem] text-muted shadow-sm max-w-full transition-colors cursor-pointer"
              title="Open Recruiter Quick Scorecard, Call Booking & Document Vault"
            >
              <span className="w-2 h-2 rounded-full bg-accent-secondary animate-pulse shrink-0" />
              <span className="text-text font-medium truncate">
                Available for SDE Roles
              </span>
              <span className="hidden sm:inline text-dimmed">·</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-dimmed shrink-0">
                <MapPin size={11} className="text-accent" /> Indore, India
              </span>
              <span className="px-2 py-0.5 rounded-full bg-accent-secondary/15 text-accent-secondary font-semibold text-[0.6rem] sm:text-[0.64rem] shrink-0 group-hover:bg-accent-secondary group-hover:text-black transition-colors">
                Recruiter Hub →
              </span>
            </button>
          </motion.div>

          {/* Identity & Headline */}
          <motion.div {...fadeUp(0.12)} className="min-w-0">
            <div className="flex items-center gap-2.5 mb-2.5 sm:mb-3">
              <span className="w-5 sm:w-6 h-[2px] rounded-full bg-accent shrink-0" />
              <div className="h-5 overflow-hidden relative flex items-center min-w-0">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROLES[roleIndex]}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="font-mono text-[0.66rem] sm:text-[0.78rem] uppercase tracking-[0.11em] sm:tracking-[0.14em] text-accent font-semibold truncate"
                  >
                    {ROLES[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <h1 className="font-syne text-[clamp(1.75rem,7.2vw,3.5rem)] leading-[1.1] font-extrabold text-text tracking-[-0.03em] break-words">
              Hi, I&apos;m Govind Dangi — building{" "}
              <span className="text-accent">AI-ready</span> Java &amp; full-stack
              systems.
            </h1>
          </motion.div>

          {/* Value Proposition */}
          <motion.p
            {...fadeUp(0.2)}
            className="font-body text-[0.92rem] sm:text-[1.05rem] text-muted leading-relaxed max-w-xl"
          >
            Computer Science undergraduate specializing in{" "}
            <strong className="text-text font-semibold">
              Java 17, Spring Boot, Microservices, React, and relational databases
            </strong>
            , combined with practical LLM &amp; NLP integrations using Google Gemini
            and Sentence-BERT.
          </motion.p>

          {/* Primary CTAs — Balanced full-width grid on mobile */}
          <motion.div
            {...fadeUp(0.28)}
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1"
          >
            <a
              href="#projects"
              className="inline-flex items-center justify-center gap-2 rounded-xl cta-primary px-4 sm:px-6 min-h-[44px] font-mono text-[0.72rem] sm:text-[0.8rem] font-bold uppercase tracking-wider shadow-md group whitespace-nowrap"
            >
              <span>View Projects</span>
              <ArrowDown
                size={14}
                className="group-hover:translate-y-0.5 transition-transform shrink-0"
              />
            </a>

            <a
              href="/Govind_Dangi_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("resume_open", { source: "hero" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-surface px-4 sm:px-5 min-h-[44px] text-text font-mono text-[0.72rem] sm:text-[0.8rem] font-semibold uppercase tracking-wider hover:border-accent/50 hover:bg-surface-elevated transition-colors whitespace-nowrap"
            >
              <Download size={14} className="text-accent shrink-0" />
              <span>Resume PDF</span>
            </a>

            <button
              type="button"
              onClick={copyEmail}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-surface/80 px-4 min-h-[44px] font-mono text-[0.72rem] sm:text-[0.76rem] text-muted hover:text-text hover:border-[var(--border-strong)] transition-colors min-w-0"
              title="Copy email address"
            >
              {copied ? (
                <>
                  <Check size={13} className="text-accent-secondary shrink-0" />
                  <span className="text-accent-secondary font-semibold">
                    Email Copied
                  </span>
                </>
              ) : (
                <>
                  <Copy size={13} className="shrink-0" />
                  <span className="truncate">govinddangi585@gmail.com</span>
                </>
              )}
            </button>
          </motion.div>

          {/* Socials + Core Stack */}
          <motion.div
            {...fadeUp(0.35)}
            className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1"
          >
            <div className="flex items-center gap-2">
              {[
                { href: "https://github.com/govinddangi4564", icon: FaGithub, label: "GitHub" },
                { href: "https://www.linkedin.com/in/govinddangi4564/", icon: FaLinkedin, label: "LinkedIn" },
                { href: "https://www.threads.net/@govind_dangiii", icon: FaThreads, label: "Threads" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  aria-label={social.label}
                  className="w-10 h-10 flex items-center justify-center rounded-xl border border-[var(--border)] bg-surface text-muted hover:text-accent hover:border-accent/40 transition-colors"
                >
                  <social.icon size={16} />
                </a>
              ))}
            </div>

            <span className="hidden sm:block h-5 w-px bg-[var(--border-strong)]" />

            <div className="flex flex-wrap items-center gap-1.5">
              {coreStack.map((item) => (
                <span
                  key={item.name}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface border border-[var(--border)] font-mono text-[0.65rem] sm:text-[0.68rem] text-muted"
                >
                  <item.icon size={12} className={item.color} />
                  <span>{item.name}</span>
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* RIGHT COLUMN: Interactive 3D Orbiting Core (Desktop + Mobile, Fallback for Reduced Motion / No WebGL) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center w-full"
        >
          {disable3D ? (
            <div className="w-full max-w-[440px]">
              <HeroCoreFallback />
            </div>
          ) : (
            <>
              <div className="relative w-full max-w-[360px] sm:max-w-[460px] lg:max-w-[480px] aspect-square">
                <Suspense fallback={<HeroCoreFallback />}>
                  <HeroCanvas
                    theme={theme}
                    lightMode={lightVisuals}
                    fallback={<HeroCoreFallback />}
                  />
                </Suspense>
              </div>
              <p className="mt-3 font-mono text-[0.62rem] sm:text-[0.64rem] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-dimmed text-center">
                Interactive 3D Systems Core · Drag to rotate
              </p>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
