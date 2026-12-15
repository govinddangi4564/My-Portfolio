import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Send,
  FileText,
  Phone,
  Clock,
  Copy,
  Check,
  AlertCircle,
  Calendar,
  MessageCircle,
  Briefcase,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { FaThreads } from "react-icons/fa6";
import { profile } from "../data/profile";
import { trackEvent } from "../utils/analytics";

const PRESETS = [
  {
    label: "Job Opportunity",
    subject: "Software Engineer / AI + Java Full Stack Role",
    msg: "Hi Govind, we reviewed your portfolio and would like to discuss a Software Engineer / AI + Java Full Stack Developer opportunity with our team.",
  },
  {
    label: "15-min Intro Call",
    subject: "15-min Intro Call Request",
    msg: "Hi Govind, I'd love to schedule a quick 15-minute intro call to discuss an open role / project. Please share a couple of times that work for you in IST.",
  },
  {
    label: "Project Collaboration",
    subject: "Full-Stack / AI Project Inquiry",
    msg: "Hi Govind, I have a project idea and would like to collaborate on building it with you.",
  },
];

const socials = [
  { icon: FaGithub, label: "GitHub", href: profile.githubHref },
  { icon: FaLinkedin, label: "LinkedIn", href: profile.linkedinHref },
  { icon: FaThreads, label: "Threads", href: profile.threadsHref },
  { icon: FileText, label: "Resume PDF", href: profile.resumeHref },
];

export default function Contact({ onOpenRecruiterModal }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState("idle"); // 'idle' | 'submitting' | 'sent' | 'error'
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedType, setCopiedType] = useState(null);
  const [currentTime, setCurrentTime] = useState("");
  const nameInputRef = useRef(null);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date())
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30_000);
    return () => clearInterval(interval);
  }, []);

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    trackEvent(type === "email" ? "email_copy" : "phone_copy", {
      source: "contact",
    });
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2200);
  };

  const applyPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      subject: preset.subject,
      message: preset.msg,
    }));
  };

  const handleRequestCall = () => {
    trackEvent("schedule_call_click", {
      source: "contact",
      mode: profile.bookingUrl ? "calendar" : "contact_form",
    });
    if (!profile.bookingUrl) {
      applyPreset(PRESETS[1]);
      nameInputRef.current?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
    if (!accessKey || accessKey === "your_access_key_here") {
      setStatus("error");
      setErrorMsg(
        `Form endpoint is not configured right now. Please email ${profile.email} directly.`
      );
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: form.name,
          email: form.email,
          subject: form.subject || "Portfolio Contact Inquiry",
          message: form.message,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Submission failed");
      }

      setStatus("sent");
      trackEvent("contact_submit", { status: "sent" });
      setForm({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setStatus("idle"), 4500);
    } catch {
      setStatus("error");
      trackEvent("contact_submit", { status: "error" });
      setErrorMsg(
        `Could not send your message. Please try again or email ${profile.email} directly.`
      );
    }
  };

  return (
    <section id="contact" className="section-container relative z-10 pb-16 sm:pb-24">
      <div className="surface-card rounded-3xl p-5 sm:p-9 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-6 sm:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <div className="section-eyebrow mb-2">
              <span className="w-2 h-2 rounded-full bg-accent" />
              <span>07. Contact &amp; Scheduling</span>
            </div>
            <h2 className="section-heading">Let&apos;s Connect &amp; Build</h2>
            <p className="font-body text-[0.95rem] sm:text-[1.02rem] text-muted mt-2 max-w-2xl leading-relaxed">
              Open to Software Engineer and AI + Java Full Stack opportunities.
              Book a quick intro call, message on WhatsApp, or send a note below.
            </p>
          </div>

          {onOpenRecruiterModal && (
            <button
              type="button"
              onClick={onOpenRecruiterModal}
              className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-secondary/10 border border-accent-secondary/40 text-accent-secondary font-mono text-[0.72rem] font-bold hover:bg-accent-secondary/20 transition-colors whitespace-nowrap"
            >
              <Briefcase size={14} />
              <span>Recruiter Quick Scorecard →</span>
            </button>
          )}
        </motion.div>

        {/* HR Quick-Facts Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 mb-8 pb-8 border-b border-[var(--border)]">
          {profile.hrFacts.map((fact) => (
            <div
              key={fact.label}
              className="p-3.5 rounded-2xl bg-surface-elevated border border-[var(--border)] min-w-0"
            >
              <span className="font-mono text-[0.6rem] uppercase tracking-wider text-dimmed block">
                {fact.label}
              </span>
              <span className="font-syne text-sm sm:text-[0.95rem] font-bold text-text block mt-1 leading-snug">
                {fact.value}
              </span>
              <span className="font-body text-[0.72rem] text-muted block mt-0.5 leading-snug">
                {fact.detail}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[0.92fr_1.08fr] gap-8 lg:gap-12">
          {/* Left: Fast-Track Actions & Direct Channels */}
          <div className="flex flex-col justify-between gap-6">
            <div className="space-y-3">
              {/* One-Click Booking + WhatsApp Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {profile.bookingUrl ? (
                  <a
                    href={profile.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleRequestCall}
                    className="inline-flex items-center justify-center gap-2 rounded-xl cta-primary px-4 min-h-[44px] py-2.5 font-mono text-[0.72rem] font-bold uppercase tracking-wide"
                  >
                    <Calendar size={14} />
                    <span>Book 15-min Call</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestCall}
                    className="inline-flex items-center justify-center gap-2 rounded-xl cta-primary px-4 min-h-[44px] py-2.5 font-mono text-[0.72rem] font-bold uppercase tracking-wide"
                  >
                    <Calendar size={14} />
                    <span>Request 15-min Call</span>
                  </button>
                )}

                <a
                  href={profile.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("whatsapp_click", { source: "contact" })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-secondary/10 border border-accent-secondary/40 text-accent-secondary hover:bg-accent-secondary/15 px-4 min-h-[44px] py-2.5 font-mono text-[0.72rem] font-bold uppercase tracking-wide transition-colors"
                >
                  <MessageCircle size={14} />
                  <span>WhatsApp Message</span>
                </a>
              </div>

              <div className="p-4 rounded-2xl bg-surface-elevated border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Clock size={17} className="text-accent shrink-0" />
                  <div>
                    <span className="font-mono text-[0.62rem] uppercase tracking-wider text-dimmed block">
                      Local Time (IST)
                    </span>
                    <span className="font-syne text-sm font-bold text-text">
                      Indore, India (UTC+5:30)
                    </span>
                  </div>
                </div>
                <span className="font-mono text-xs text-accent-secondary font-semibold px-2.5 py-1 rounded-lg bg-accent-secondary/10 border border-accent-secondary/25 shrink-0">
                  {currentTime || "IST"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-surface-elevated border border-[var(--border)] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-mono text-[0.62rem] uppercase tracking-wider text-dimmed block">
                    Email
                  </span>
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-sm text-text font-semibold hover:text-accent transition-colors block truncate mt-0.5"
                  >
                    {profile.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(profile.email, "email")}
                  aria-label="Copy email address"
                  className="p-2.5 rounded-xl bg-surface border border-[var(--border)] text-muted hover:text-text hover:border-accent/40 transition-colors shrink-0"
                >
                  {copiedType === "email" ? (
                    <Check size={14} className="text-accent-secondary" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-surface-elevated border border-[var(--border)] flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[0.62rem] uppercase tracking-wider text-dimmed block">
                    Phone / Call
                  </span>
                  <a
                    href={profile.phoneHref}
                    className="font-mono text-sm text-text font-semibold hover:text-accent transition-colors block mt-0.5"
                  >
                    {profile.phoneDisplay}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(profile.phoneHref.replace("tel:", ""), "phone")
                  }
                  aria-label="Copy phone number"
                  className="p-2.5 rounded-xl bg-surface border border-[var(--border)] text-muted hover:text-text hover:border-accent/40 transition-colors shrink-0"
                >
                  {copiedType === "phone" ? (
                    <Check size={14} className="text-accent-secondary" />
                  ) : (
                    <Phone size={14} />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-5 border-t border-[var(--border)]">
              <span className="font-mono text-[0.65rem] uppercase tracking-wider text-dimmed block mb-3 font-semibold">
                Profiles &amp; Resume
              </span>
              <div className="flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer me"
                    onClick={() => {
                      if (s.label === "Resume PDF") {
                        trackEvent("resume_open", { source: "contact" });
                      }
                    }}
                    className="inline-flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-wide px-3.5 py-2 rounded-xl bg-surface-elevated border border-[var(--border)] text-text hover:border-accent/50 transition-colors font-semibold"
                  >
                    <s.icon size={13} className="text-accent" />
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <span className="font-mono text-[0.64rem] uppercase tracking-wider text-dimmed block mb-2 font-semibold">
                Quick Templates
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className="px-3 py-1.5 rounded-lg bg-surface-elevated border border-[var(--border)] font-mono text-[0.68rem] text-muted hover:text-text hover:border-accent/40 transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="font-mono text-[0.66rem] uppercase tracking-wider text-muted mb-1.5 block font-semibold"
                >
                  Your Name
                </label>
                <input
                  ref={nameInputRef}
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Alex Mercer"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-surface-elevated border border-[var(--border)] rounded-xl px-4 py-2.5 font-body text-base sm:text-sm text-text placeholder:text-dimmed outline-none focus:border-accent transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="font-mono text-[0.66rem] uppercase tracking-wider text-muted mb-1.5 block font-semibold"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="alex@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-surface-elevated border border-[var(--border)] rounded-xl px-4 py-2.5 font-body text-base sm:text-sm text-text placeholder:text-dimmed outline-none focus:border-accent transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="font-mono text-[0.66rem] uppercase tracking-wider text-muted mb-1.5 block font-semibold"
              >
                Subject / Role
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                placeholder="Software Engineer Opportunity"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full bg-surface-elevated border border-[var(--border)] rounded-xl px-4 py-2.5 font-body text-base sm:text-sm text-text placeholder:text-dimmed outline-none focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="font-mono text-[0.66rem] uppercase tracking-wider text-muted mb-1.5 block font-semibold"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                placeholder="Share details about the role, project, or inquiry..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full bg-surface-elevated border border-[var(--border)] rounded-xl px-4 py-2.5 font-body text-base sm:text-sm text-text placeholder:text-dimmed outline-none focus:border-accent transition-colors resize-y min-h-[100px]"
              />
            </div>

            {status === "error" && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 font-body text-xs text-rose-500"
              >
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {status === "sent" && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-accent-secondary/35 bg-accent-secondary/10 p-3 font-body text-xs text-accent-secondary font-medium"
              >
                <Check size={15} className="shrink-0" />
                <span>Message sent successfully! I&apos;ll get back to you soon.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl cta-primary px-7 min-h-[44px] py-3 font-mono text-xs uppercase font-bold tracking-wider sm:self-start disabled:opacity-60"
            >
              {status === "submitting" ? (
                "Sending..."
              ) : (
                <>
                  <Send size={13} />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
