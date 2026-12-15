import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Search, X } from "lucide-react";
import { projects } from "../data/projects";
import ProjectCard from "./ProjectCard";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "java", label: "Java & Spring" },
  { id: "ai", label: "AI & ML" },
  { id: "web", label: "Full-Stack Web" },
];

export default function AllProjectsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = category === "all" || p.categories?.includes(category);
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <div className="pt-28 pb-20 min-h-screen relative z-10">
      <div className="section-container">
        <div className="mb-8">
          <a
            href="#"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted hover:text-text bg-surface px-4 py-2.5 rounded-full border border-[var(--border-strong)] hover:border-accent/50 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Portfolio</span>
          </a>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8"
        >
          <div className="section-eyebrow mb-2">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span>Complete Archive · {projects.length} Projects</span>
          </div>
          <h1 className="section-heading">All Systems &amp; Repositories</h1>
          <p className="font-body text-base text-muted max-w-2xl mt-2">
            Every shipped full-stack web platform, Spring Cloud microservice,
            Hibernate/JPA persistence layer, and Gemini/NLP AI build.
          </p>
        </motion.div>

        {/* Filter & Search Bar */}
        <div className="surface-card rounded-2xl p-4 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3.5 min-h-[38px] py-1.5 rounded-xl font-mono text-xs font-semibold border transition-colors ${
                    active
                      ? "cta-primary border-transparent"
                      : "bg-surface-elevated border-[var(--border)] text-muted hover:text-text"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-dimmed"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, stack, or topic..."
              aria-label="Search projects"
              className="w-full rounded-xl border border-[var(--border)] bg-surface-elevated pl-9 pr-8 py-2 font-mono text-base sm:text-xs text-text placeholder:text-dimmed outline-none focus:border-accent"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-dimmed hover:text-text"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="surface-card rounded-2xl p-12 text-center font-mono text-sm text-muted">
            No projects matched &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.25) }}
              >
                <ProjectCard project={p} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
