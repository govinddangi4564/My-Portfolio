import { useState } from "react";
import { ExternalLink, Award, Layers } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import TiltCard from "./TiltCard";
import { trackEvent } from "../utils/analytics";

const statusMeta = {
  live: {
    label: "Live",
    className:
      "text-emerald-500 border-emerald-500/35 bg-emerald-500/10",
    dot: true,
  },
  complete: {
    label: "Completed",
    className: "text-accent border-accent/35 bg-accent-soft",
    dot: false,
  },
  wip: {
    label: "In Progress",
    className: "text-amber-500 border-amber-500/35 bg-amber-500/10",
    dot: false,
  },
};

export default function ProjectCard({ project, featured = false, onFocus }) {
  const [imgError, setImgError] = useState(false);
  const Icon = project.Icon || Layers;
  const status = statusMeta[project.status] || statusMeta.complete;
  const hasLive = project.live && project.live !== "#";

  return (
    <TiltCard
      className="surface-card surface-card-interactive group rounded-2xl w-full h-full flex flex-col overflow-hidden"
      hoverY={-4}
    >
      <article
        onMouseEnter={() => onFocus?.()}
        className="w-full h-full flex flex-col"
      >
        <div
          className={`flex flex-col flex-1 ${
            featured ? "lg:grid lg:grid-cols-[1.05fr_1fr]" : ""
          }`}
        >
          {/* Media Preview */}
          <div
            className={`relative w-full ${
              featured
                ? "min-h-[220px] lg:min-h-[300px] border-b lg:border-b-0 lg:border-r"
                : "h-44 sm:h-48 border-b"
            } overflow-hidden bg-surface-elevated border-[var(--border)] shrink-0`}
          >
            {project.bgImage && !imgError ? (
              <img
                src={project.bgImage}
                alt={project.name}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center ambient-spotlight">
                <Icon size={40} className="text-accent opacity-70" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35" />

            {/* Top Badges */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10 min-w-0">
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.6rem] sm:text-[0.62rem] px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-sm border border-white/15 text-white min-w-0 max-w-[68%] sm:max-w-none">
                <Icon size={11} className="text-sky-300 shrink-0" />
                <span className="truncate">{project.archLabel}</span>
              </span>

              <span
                className={`inline-flex items-center gap-1.5 font-mono text-[0.58rem] sm:text-[0.6rem] uppercase tracking-wider px-2.5 py-1 rounded-full border font-semibold backdrop-blur-sm shrink-0 ${status.className}`}
              >
                {status.dot && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                )}
                {status.label}
              </span>
            </div>

            {/* Recognition Highlight Badge */}
            {project.highlight && (
              <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.64rem] font-semibold px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-sm border border-emerald-400/40 text-emerald-300">
                  <Award size={12} className="shrink-0" />
                  <span className="truncate">{project.highlight}</span>
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
            <div>
              <h3 className="font-syne text-[1.15rem] sm:text-[1.32rem] font-bold text-text group-hover:text-accent transition-colors leading-snug">
                {project.name}
              </h3>

              <p className="font-body text-[0.86rem] sm:text-[0.9rem] text-muted leading-relaxed mt-2">
                {project.description}
              </p>

              {/* Architecture Highlights */}
              {project.metrics && project.metrics.length > 0 && (
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-xl bg-surface-elevated/80 border border-[var(--border)] mt-4">
                  {project.metrics.map((m) => (
                    <div key={m.label} className="text-center min-w-0">
                      <span className="block font-syne text-[0.78rem] sm:text-[0.95rem] font-bold text-text truncate">
                        {m.value}
                      </span>
                      <span className="font-mono text-[0.54rem] sm:text-[0.62rem] text-dimmed uppercase tracking-wider block truncate">
                        {m.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Tech Stack Tags */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[0.64rem] px-2.5 py-1 rounded-md bg-surface-elevated border border-[var(--border)] text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer Links */}
            <div className="flex flex-wrap items-center gap-2 pt-3.5 border-t border-[var(--border)]">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("project_github_click", {
                      project: project.shortName || project.name,
                      source: "card",
                    })
                  }
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] rounded-xl border border-[var(--border-strong)] bg-surface-elevated text-text font-mono text-[0.68rem] sm:text-[0.7rem] font-semibold uppercase tracking-wide hover:border-accent/50 transition-colors whitespace-nowrap"
                >
                  <FaGithub size={13} />
                  <span>Source Code</span>
                </a>
              )}
              {hasLive && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("project_live_click", {
                      project: project.shortName || project.name,
                      source: "card",
                    })
                  }
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] rounded-xl cta-primary font-mono text-[0.68rem] sm:text-[0.7rem] font-bold uppercase tracking-wide sm:ml-auto whitespace-nowrap"
                >
                  <ExternalLink size={13} />
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
