import { useState, useCallback, useMemo, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { projects } from "../data/projects";
import ProjectCard from "./ProjectCard";
import { trackEvent } from "../utils/analytics";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Box,
  LayoutGrid,
} from "lucide-react";

const ProjectsShowcase3D = lazy(() => import("./ProjectsShowcase3D"));

const CATEGORIES = [
  { id: "all", label: "All Systems" },
  { id: "java", label: "Java & Spring" },
  { id: "ai", label: "AI & ML" },
  { id: "web", label: "Full-Stack Web" },
];

export default function Projects({ theme, lightVisuals = false }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | '3d'
  const [selected, setSelected] = useState(0);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "all") return projects;
    return projects.filter((p) => p.categories?.includes(selectedCategory));
  }, [selectedCategory]);

  const getCategoryCount = (id) => {
    if (id === "all") return projects.length;
    return projects.filter((p) => p.categories?.includes(id)).length;
  };

  const safeSelected =
    filteredProjects.length > 0 ? selected % filteredProjects.length : 0;
  const activeProject = filteredProjects[safeSelected] || projects[0];

  const handleCategoryChange = (id) => {
    setSelectedCategory(id);
    setSelected(0);
  };

  const goNext = useCallback(() => {
    setSelected((prev) =>
      filteredProjects.length ? (prev + 1) % filteredProjects.length : 0
    );
  }, [filteredProjects.length]);

  const goPrev = useCallback(() => {
    setSelected((prev) =>
      filteredProjects.length
        ? (prev - 1 + filteredProjects.length) % filteredProjects.length
        : 0
    );
  }, [filteredProjects.length]);

  const visibleProjects =
    selectedCategory === "all" ? filteredProjects.slice(0, 3) : filteredProjects;
  const hiddenCount =
    selectedCategory === "all"
      ? Math.max(0, filteredProjects.length - visibleProjects.length)
      : 0;

  return (
    <section id="projects" className="section-container relative z-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="section-eyebrow mb-2">
          <span className="w-2 h-2 rounded-full bg-accent" />
          <span>02. Selected Work</span>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="section-heading">Featured Projects &amp; Systems</h2>
            <p className="font-body text-[0.95rem] sm:text-[1.02rem] text-muted mt-2 max-w-2xl leading-relaxed">
              Distributed Spring Cloud backends, AI decision platforms powered by
              Google Gemini and Sentence-BERT, and full-stack web applications.
            </p>
          </div>

          {!lightVisuals && (
            <div className="inline-flex items-center p-1 rounded-xl bg-surface border border-[var(--border)] self-start">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[0.7rem] font-semibold transition-colors ${
                  viewMode === "grid"
                    ? "cta-primary"
                    : "text-muted hover:text-text"
                }`}
              >
                <LayoutGrid size={13} /> Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[0.7rem] font-semibold transition-colors ${
                  viewMode === "3d"
                    ? "cta-primary"
                    : "text-muted hover:text-text"
                }`}
              >
                <Box size={13} /> 3D View
              </button>
            </div>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 mt-6">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`inline-flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 rounded-xl px-3 sm:px-4 min-h-[40px] py-2 font-mono text-[0.7rem] sm:text-[0.72rem] font-semibold transition-all border ${
                  isActive
                    ? "cta-primary border-transparent shadow-sm"
                    : "bg-surface border-[var(--border)] text-muted hover:text-text hover:border-[var(--border-strong)]"
                }`}
              >
                <span className="truncate">{cat.label}</span>
                <span
                  className={`text-[0.6rem] sm:text-[0.62rem] px-1.5 py-0.5 rounded-full shrink-0 ${
                    isActive
                      ? "bg-black/15 text-current dark:bg-black/20"
                      : "bg-surface-elevated text-dimmed"
                  }`}
                >
                  {getCategoryCount(cat.id)}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Optional Lazy-Loaded 3D Carousel */}
      {viewMode === "3d" && !lightVisuals && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 surface-card rounded-2xl overflow-hidden"
        >
          <div className="px-4 sm:px-5 py-3 border-b border-[var(--border)] bg-surface-elevated/70 flex items-center justify-between font-mono text-[0.68rem] text-muted">
            <span className="inline-flex items-center gap-2 text-text font-semibold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-accent-secondary animate-pulse" />
              3D Project Carousel
            </span>
            <span>
              {String(safeSelected + 1).padStart(2, "0")} /{" "}
              {String(filteredProjects.length).padStart(2, "0")}
            </span>
          </div>

          <div className="relative h-[320px] sm:h-[400px] bg-bg/60">
            <Suspense
              fallback={
                <div className="h-full w-full flex items-center justify-center font-mono text-xs text-muted">
                  Loading interactive 3D showcase...
                </div>
              }
            >
              <ProjectsShowcase3D
                projects={filteredProjects}
                selected={safeSelected}
                onSelect={setSelected}
                theme={theme}
                lightMode={lightVisuals}
              />
            </Suspense>

            <div className="absolute top-1/2 -translate-y-1/2 left-3 right-3 flex justify-between pointer-events-none z-20">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous project"
                className="pointer-events-auto w-9 h-9 rounded-xl bg-surface/90 border border-[var(--border-strong)] flex items-center justify-center text-text hover:border-accent/50 shadow-md"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next project"
                className="pointer-events-auto w-9 h-9 rounded-xl bg-surface/90 border border-[var(--border-strong)] flex items-center justify-center text-text hover:border-accent/50 shadow-md"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="px-4 py-2.5 border-t border-[var(--border)] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {filteredProjects.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(idx)}
                className={`px-3 py-1.5 rounded-lg font-mono text-[0.68rem] whitespace-nowrap transition-colors border ${
                  safeSelected === idx
                    ? "cta-primary border-transparent font-bold"
                    : "bg-surface border-[var(--border)] text-muted hover:text-text"
                }`}
              >
                {p.shortName}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="p-4 sm:p-5 border-t border-[var(--border)] bg-surface/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-syne text-lg font-bold text-text">
                  {activeProject.name}
                </h3>
                <p className="font-body text-xs sm:text-sm text-muted mt-0.5 line-clamp-2 max-w-2xl">
                  {activeProject.description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeProject.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("project_github_click", {
                      project: activeProject.shortName || activeProject.name,
                      source: "carousel_3d",
                    })
                  }
                  className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-surface font-mono text-[0.7rem] font-semibold text-text hover:border-accent/50"
                >
                  Source Code
                </a>
                {activeProject.live && activeProject.live !== "#" && (
                  <a
                    href={activeProject.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("project_live_click", {
                        project: activeProject.shortName || activeProject.name,
                        source: "carousel_3d",
                      })
                    }
                    className="px-4 py-2 rounded-xl cta-primary font-mono text-[0.7rem] font-bold"
                  >
                    Live Demo ↗
                  </a>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}

      {/* Bento Project Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        {visibleProjects.map((project, index) => {
          const isPanoramic = selectedCategory === "all" && index === 0;
          return (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.2) }}
              className={isPanoramic ? "md:col-span-2" : ""}
            >
              <ProjectCard
                project={project}
                featured={isPanoramic}
                onFocus={() => {
                  const idx = filteredProjects.findIndex(
                    (p) => p.id === project.id
                  );
                  if (idx !== -1) setSelected(idx);
                }}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Full Archive CTA */}
      <div className="surface-card rounded-2xl p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <h3 className="font-syne text-lg sm:text-xl font-bold text-text">
            {hiddenCount > 0
              ? `Browse ${hiddenCount} more systems in the full archive`
              : `Explore the complete ${projects.length}-project archive`}
          </h3>
          <p className="font-body text-sm text-muted mt-1">
            Filter and search every Java microservice, Hibernate/JPA persistence
            layer, AI build, and full-stack web app.
          </p>
        </div>

        <a
          href="#all-projects"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl cta-primary px-6 min-h-[44px] py-3 font-mono text-[0.75rem] uppercase font-bold tracking-wider shrink-0 group"
        >
          <span>View All {projects.length} Projects</span>
          <ArrowRight
            size={15}
            className="group-hover:translate-x-1 transition-transform"
          />
        </a>
      </div>
    </section>
  );
}
