import { useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  Download,
  Copy,
  Check,
  MapPin,
  Cpu,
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

const innerOrbitSkills = [
  { name: "Java", Icon: FaJava, color: "text-[#e76f51]" },
  { name: "Spring", Icon: SiSpringboot, color: "text-[#6DB33F]" },
  { name: "React", Icon: FaReact, color: "text-[#61DAFB]" },
  { name: "Gemini", Icon: SiGooglegemini, color: "text-accent" },
  { name: "MySQL", Icon: SiMysql, color: "text-[#4479A1]" },
  { name: "Postgres", Icon: SiPostgresql, color: "text-[#336791]" },
];

const outerOrbitSkills = [
  { name: "Hibernate", Icon: SiHibernate, color: "text-[#b5a642]" },
  { name: "APIs", Icon: TbApi, color: "text-sky-400" },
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

function OrbitSkillRing({ skills, radiusPercent, direction }) {
  const ringClass = direction === "cw" ? "orbit-ring-cw" : "orbit-ring-ccw";
  const counterClass =
    direction === "cw" ? "orbit-item-counter-cw" : "orbit-item-counter-ccw";

  return (
    <div className={`absolute inset-0 pointer-events-none ${ringClass}`}>
      {skills.map(({ name, Icon, color }, i) => {
        const angle = (i / skills.length) * Math.PI * 2;
        const left = 50 + Math.cos(angle) * radiusPercent;
        const top = 50 + Math.sin(angle) * radiusPercent;
        return (
          <div
            key={name}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            <div className={`flex flex-col items-center gap-0.5 ${counterClass}`}>
              <div className="w-8 h-8 rounded-lg bg-surface-elevated border border-[var(--border-strong)] shadow-md flex items-center justify-center">
                <Icon size={16} className={color} />
              </div>
              <span className="font-mono text-[8.5px] font-bold text-text/90 whitespace-nowrap leading-none">
                {name}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MobileSkillsOrbit() {
  return (
    <div className="relative w-full max-w-[356px] mx-auto aspect-square rounded-3xl border border-[var(--border)] bg-surface overflow-hidden shadow-lg p-2">
      <div className="absolute inset-0 ambient-spotlight opacity-70 pointer-events-none" />

      {/* Subtle Orbital Track Rings */}
      <div className="absolute inset-[6%] rounded-full border border-accent/20 pointer-events-none" />
      <div className="absolute inset-[22%] rounded-full border border-dashed border-accent-secondary/25 pointer-events-none" />

      {/* Outer Ring (10 skills, GPU counter-clockwise) */}
      <OrbitSkillRing
        skills={outerOrbitSkills}
        radiusPercent={43}
        direction="ccw"
      />

      {/* Inner Ring (6 skills, GPU clockwise) */}
      <OrbitSkillRing
        skills={innerOrbitSkills}
        radiusPercent={27}
        direction="cw"
      />

      {/* Center Core */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[78px] h-[78px] rounded-full bg-accent-soft border border-accent/45 flex flex-col items-center justify-center text-center shadow-[0_0_24px_rgba(56,189,248,0.2)]">
        <Cpu size={20} className="text-accent mb-0.5" />
        <span className="font-syne text-[10px] font-extrabold text-text leading-tight">
          AI + Java
        </span>
        <span className="font-mono text-[7px] uppercase tracking-wider text-accent-secondary font-bold">
          Core
        </span>
      </div>
    </div>
  );
}

function HeroCoreFallback() {
  return <MobileSkillsOrbit />;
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

        {/* RIGHT COLUMN: GPU CSS Orbit on Mobile (60fps, Zero WebGL) / Interactive 3D Core on Desktop */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center w-full"
        >
          {disable3D || lightVisuals ? (
            <MobileSkillsOrbit />
          ) : (
            <>
              <div className="relative w-full max-w-[460px] lg:max-w-[480px] aspect-square">
                <Suspense fallback={<HeroCoreFallback />}>
                  <HeroCanvas
                    theme={theme}
                    lightMode={false}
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
