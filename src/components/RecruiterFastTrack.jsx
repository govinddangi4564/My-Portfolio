import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Download,
  Phone,
  X,
  Trophy,
  Award,
  Zap,
  Copy,
  Check,
  LockKeyhole,
  Calendar,
  MessageCircle,
} from "lucide-react";
import { profile } from "../data/profile";
import { sound } from "../utils/sound";
import { trackEvent } from "../utils/analytics";

const targetRoles = [
  {
    role: "Java Backend Engineer",
    tag: "Primary Track",
    focus: "Java 17+, Spring Boot, Spring Cloud, REST APIs, JPA/Hibernate, MySQL & PostgreSQL",
  },
  {
    role: "AI + Java Full Stack Developer",
    tag: "Core Focus",
    focus: "Spring Boot backends, React.js frontends, Google Gemini AI & Sentence-BERT NLP",
  },
  {
    role: "Software Engineer (SDE-1 / Fresher)",
    tag: "Role Fit",
    focus: "DSA, OOP principles, ACID database design, clean APIs & Git workflows",
  },
  {
    role: "Distributed Systems & Microservices",
    tag: "Hands-On",
    focus: "Eureka Discovery, API Gateway, Config Server, WebClient, Redis & Kafka basics",
  },
];

export default function RecruiterFastTrack({
  isOpen,
  onClose,
  onOpenDocumentVault,
}) {
  const [copiedType, setCopiedType] = useState(null);

  const copy = (text, type) => {
    navigator.clipboard.writeText(text);
    trackEvent(type === "email" ? "email_copy" : "phone_copy", {
      source: "recruiter_modal",
    });
    setCopiedType(type);
    sound.playSuccess();
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleBookCall = () => {
    trackEvent("schedule_call_click", {
      source: "recruiter_modal",
      mode: profile.bookingUrl ? "calendar" : "contact_form",
    });
    if (!profile.bookingUrl) {
      onClose();
      window.location.assign("#contact");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[1000] flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md overflow-y-auto overscroll-contain"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="recruiter-title"
            className="w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] my-auto bg-[var(--modal-bg)] rounded-3xl border border-[var(--border-strong)] shadow-2xl overflow-y-auto p-5 sm:p-7 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-surface-elevated border border-[var(--border)] text-muted hover:text-text transition-colors"
              aria-label="Close modal"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 mb-5 pr-10">
              <div className="w-10 h-10 rounded-2xl bg-accent-soft border border-accent/30 text-accent flex items-center justify-center shrink-0">
                <Briefcase size={19} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="recruiter-title"
                    className="font-syne text-lg sm:text-xl font-bold text-text"
                  >
                    Recruiter Quick Scorecard
                  </h2>
                  <span className="font-mono text-[0.6rem] px-2 py-0.5 rounded-full bg-accent-secondary/10 border border-accent-secondary/30 text-accent-secondary font-semibold uppercase">
                    Open to Roles
                  </span>
                </div>
                <p className="font-mono text-[0.68rem] text-muted mt-0.5">
                  {profile.name} · B.Tech CSE (PIEMR Indore · 2027) · CGPA 7.13
                </p>
              </div>
            </div>

            {/* HR Quick-Facts Strip */}
            <div className="mb-5">
              <span className="font-mono text-[0.65rem] uppercase tracking-wider text-accent font-semibold block mb-2.5">
                HR Quick Facts
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {profile.hrFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="p-2.5 rounded-xl bg-surface-elevated border border-[var(--border)] min-w-0"
                  >
                    <span className="font-mono text-[0.58rem] uppercase tracking-wider text-dimmed block">
                      {fact.label}
                    </span>
                    <span className="font-syne text-[0.8rem] font-bold text-text block mt-0.5 leading-snug">
                      {fact.value}
                    </span>
                    <span className="font-body text-[0.66rem] text-muted block leading-tight mt-0.5">
                      {fact.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Role Alignment */}
            <div className="mb-5">
              <span className="font-mono text-[0.65rem] uppercase tracking-wider text-accent font-semibold block mb-2.5">
                Target Role Alignment
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {targetRoles.map((item) => (
                  <div
                    key={item.role}
                    className="p-3.5 rounded-xl bg-surface-elevated border border-[var(--border)]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-syne text-[0.86rem] font-bold text-text">
                        {item.role}
                      </span>
                      <span className="font-mono text-[0.6rem] font-semibold text-accent-secondary shrink-0">
                        {item.tag}
                      </span>
                    </div>
                    <p className="font-body text-[0.74rem] text-muted leading-snug">
                      {item.focus}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Proofs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
              <div className="p-3 rounded-xl bg-surface-elevated border border-[var(--border)] text-center">
                <Trophy size={16} className="text-accent-secondary mx-auto mb-1" />
                <span className="font-syne text-sm font-bold block text-text">
                  Top 106 / 85K+
                </span>
                <span className="font-mono text-[0.6rem] text-dimmed block">
                  Solution Challenge 2026
                </span>
              </div>

              <div className="p-3 rounded-xl bg-surface-elevated border border-[var(--border)] text-center">
                <Award size={16} className="text-amber-500 mx-auto mb-1" />
                <span className="font-syne text-sm font-bold block text-text">
                  90.7% / 82.4%
                </span>
                <span className="font-mono text-[0.6rem] text-dimmed block">
                  Class X / XII Aggregate
                </span>
              </div>

              <div className="p-3 rounded-xl bg-surface-elevated border border-[var(--border)] text-center">
                <Zap size={16} className="text-accent mx-auto mb-1" />
                <span className="font-syne text-sm font-bold block text-text">
                  AI + Spring Cloud
                </span>
                <span className="font-mono text-[0.6rem] text-dimmed block">
                  Gemini, NLP &amp; Microservices
                </span>
              </div>
            </div>

            {/* Direct Candidate Actions */}
            <div className="p-4 rounded-2xl bg-accent-soft border border-accent/25 space-y-3">
              <div>
                <span className="font-syne text-sm font-bold text-text block">
                  Direct Candidate Actions
                </span>
                <span className="font-mono text-[0.68rem] text-muted block">
                  Schedule an intro call, message on WhatsApp, or view documents:
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {profile.bookingUrl ? (
                  <a
                    href={profile.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleBookCall}
                    className="px-3.5 min-h-[42px] py-2 rounded-xl cta-primary font-mono text-[0.72rem] font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Calendar size={13} /> Book 15-min Call
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleBookCall}
                    className="px-3.5 min-h-[42px] py-2 rounded-xl cta-primary font-mono text-[0.72rem] font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Calendar size={13} /> Request Call
                  </button>
                )}

                <a
                  href={profile.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("whatsapp_click", { source: "recruiter_modal" })
                  }
                  className="px-3 min-h-[42px] py-2 rounded-xl bg-surface border border-accent-secondary/40 text-accent-secondary hover:bg-accent-secondary/10 font-mono text-[0.72rem] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <MessageCircle size={13} /> WhatsApp
                </a>

                <a
                  href={profile.resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("resume_open", { source: "recruiter_modal" })
                  }
                  className="px-3 min-h-[42px] py-2 rounded-xl bg-surface border border-[var(--border-strong)] text-text hover:border-accent/50 font-mono text-[0.72rem] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Download size={13} className="text-accent" /> Resume PDF
                </a>

                <button
                  onClick={onOpenDocumentVault}
                  type="button"
                  className="px-3 min-h-[42px] py-2 rounded-xl bg-surface border border-[var(--border-strong)] text-text hover:border-accent/50 font-mono text-[0.72rem] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <LockKeyhole size={13} className="text-accent-secondary" /> Documents
                </button>

                <button
                  onClick={() => copy(profile.email, "email")}
                  type="button"
                  className="px-3 min-h-[42px] py-2 rounded-xl bg-surface border border-[var(--border-strong)] text-text hover:border-accent/50 font-mono text-[0.72rem] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  {copiedType === "email" ? (
                    <Check size={13} className="text-accent-secondary" />
                  ) : (
                    <Copy size={13} />
                  )}
                  <span>{copiedType === "email" ? "Copied" : "Email"}</span>
                </button>

                <button
                  onClick={() => copy(profile.phoneHref.replace("tel:", ""), "phone")}
                  type="button"
                  className="px-3 min-h-[42px] py-2 rounded-xl bg-surface border border-[var(--border-strong)] text-text hover:border-accent/50 font-mono text-[0.72rem] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  {copiedType === "phone" ? (
                    <Check size={13} className="text-accent-secondary" />
                  ) : (
                    <Phone size={13} />
                  )}
                  <span>{copiedType === "phone" ? "Copied" : "Phone"}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
