import { useEffect, useState, lazy, Suspense } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ReactLenis } from "lenis/react";
import { Analytics } from "@vercel/analytics/react";
import { Sparkles } from "lucide-react";
import ParticleGridBackground from "./components/ParticleGridBackground";
import ScrollProgress from "./components/ScrollProgress";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import StatsBar from "./components/StatsBar";
import About from "./components/About";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Achievements from "./components/Achievements";
import Timeline from "./components/Timeline";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import useMediaQuery from "./hooks/useMediaQuery";
import { sound } from "./utils/sound";
import { trackCampaignLanding, trackEvent } from "./utils/analytics";

const Terminal = lazy(() => import("./components/Terminal"));
const GithubStats = lazy(() => import("./components/GithubStats"));
const AllProjectsPage = lazy(() => import("./components/AllProjectsPage"));
const CommandPalette = lazy(() => import("./components/CommandPalette"));
const RecruiterFastTrack = lazy(() => import("./components/RecruiterFastTrack"));
const DocumentVault = lazy(() => import("./components/DocumentVault"));
const PortfolioAssistant = lazy(() => import("./components/PortfolioAssistant"));

export default function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
  });
  const [currentPage, setCurrentPage] = useState(() =>
    window.location.hash === "#all-projects" ? "all-projects" : "home"
  );
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isRecruiterModalOpen, setIsRecruiterModalOpen] = useState(false);
  const [isDocumentVaultOpen, setIsDocumentVaultOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => sound.enabled);

  const isTouchDevice = useMediaQuery("(pointer: coarse)");
  const isSmallScreen = useMediaQuery("(max-width: 768px)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const useLightVisuals = isTouchDevice || isSmallScreen || prefersReducedMotion;
  const disable3D = prefersReducedMotion;

  useEffect(() => {
    trackCampaignLanding();
  }, []);

  useEffect(() => {
    const scrollToHash = (hash) => {
      if (!hash || hash === "#" || hash === "#all-projects") {
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }
      const attempt = (tries = 0) => {
        const target = document.querySelector(hash);
        if (target) {
          target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
        } else if (tries < 12) {
          setTimeout(() => attempt(tries + 1), 60);
        }
      };
      attempt();
    };

    const handleHashChange = () => {
      if (window.location.hash === "#all-projects") {
        setCurrentPage("all-projects");
        window.scrollTo({ top: 0, behavior: "auto" });
      } else {
        setCurrentPage("home");
        scrollToHash(window.location.hash);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const modalOpen =
      isRecruiterModalOpen ||
      isDocumentVaultOpen ||
      isTerminalOpen ||
      isCommandPaletteOpen;
    if (!modalOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";

    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
    };
  }, [
    isRecruiterModalOpen,
    isDocumentVaultOpen,
    isTerminalOpen,
    isCommandPaletteOpen,
  ]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("light", theme === "light");
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "light" ? "#f8fafc" : "#090b10");
    }
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "`" || e.key === "~") {
        const tag = document.activeElement?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA") {
          e.preventDefault();
          setIsTerminalOpen((prev) => !prev);
          sound.playClick();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        sound.playClick();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const toggleSound = () => setSoundEnabled(sound.toggle());

  const appTree = (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-bg text-text relative overflow-x-clip">
        <ScrollProgress />
        <ParticleGridBackground theme={theme} lightMode={useLightVisuals} />

        {isTerminalOpen && (
          <Suspense fallback={null}>
            <Terminal
              isOpen={isTerminalOpen}
              onClose={() => setIsTerminalOpen(false)}
            />
          </Suspense>
        )}
        {isCommandPaletteOpen && (
          <Suspense fallback={null}>
            <CommandPalette
              isOpen={isCommandPaletteOpen}
              onClose={() => setIsCommandPaletteOpen(false)}
              onToggleTheme={toggleTheme}
              theme={theme}
              onOpenTerminal={() => setIsTerminalOpen(true)}
              onOpenAssistant={() => {
                trackEvent("assistant_open", { source: "command_palette" });
                setIsAssistantOpen(true);
              }}
              soundEnabled={soundEnabled}
              onToggleSound={toggleSound}
            />
          </Suspense>
        )}
        {isRecruiterModalOpen && (
          <Suspense fallback={null}>
            <RecruiterFastTrack
              isOpen={isRecruiterModalOpen}
              onClose={() => setIsRecruiterModalOpen(false)}
              onOpenDocumentVault={() => {
                trackEvent("document_vault_open", { source: "recruiter_modal" });
                setIsDocumentVaultOpen(true);
              }}
            />
          </Suspense>
        )}
        {isDocumentVaultOpen && (
          <Suspense fallback={null}>
            <DocumentVault
              isOpen={isDocumentVaultOpen}
              onClose={() => setIsDocumentVaultOpen(false)}
            />
          </Suspense>
        )}

        <Navbar
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenTerminal={() => setIsTerminalOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenRecruiterModal={() => {
            trackEvent("scorecard_open", { source: "navbar" });
            setIsRecruiterModalOpen(true);
          }}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
        />

        <AnimatePresence mode="wait">
          {currentPage === "home" ? (
            <motion.main
              key="home"
              className="relative z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <Hero
                theme={theme}
                lightVisuals={useLightVisuals}
                disable3D={disable3D}
                onOpenRecruiterModal={() => {
                  trackEvent("scorecard_open", { source: "hero_pill" });
                  setIsRecruiterModalOpen(true);
                }}
              />
              <StatsBar />
              <About />
              <Projects theme={theme} lightVisuals={useLightVisuals} />
              <Skills />
              <Achievements />
              <Timeline />
              <Suspense fallback={<div className="min-h-[240px]" />}>
                <GithubStats theme={theme} />
              </Suspense>
              <Contact
                onOpenRecruiterModal={() => {
                  trackEvent("scorecard_open", { source: "contact" });
                  setIsRecruiterModalOpen(true);
                }}
              />
            </motion.main>
          ) : (
            <motion.main
              key="all-projects"
              className="relative z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <Suspense fallback={<div className="min-h-screen" />}>
                <AllProjectsPage />
              </Suspense>
            </motion.main>
          )}
        </AnimatePresence>

        <div className="relative z-10">
          <Footer onOpenTerminal={() => setIsTerminalOpen(true)} />
        </div>

        {/* Floating AI Assistant Trigger */}
        {!isAssistantOpen && (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              trackEvent("assistant_open", { source: "floating_button" });
              setIsAssistantOpen(true);
            }}
            aria-label="Open AI assistant to ask about Govind"
            className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 sm:right-6 z-40 inline-flex items-center gap-2 rounded-full cta-primary px-4 py-2.5 shadow-xl border border-white/10 font-mono text-xs font-bold tracking-wide hover:scale-[1.03] transition-transform"
          >
            <Sparkles size={14} />
            <span>Ask AI</span>
          </button>
        )}

        {isAssistantOpen && (
          <Suspense fallback={null}>
            <PortfolioAssistant
              isOpen={isAssistantOpen}
              onClose={() => setIsAssistantOpen(false)}
            />
          </Suspense>
        )}

        <Analytics />
      </div>
    </MotionConfig>
  );

  if (useLightVisuals || prefersReducedMotion) return appTree;

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        duration: 1.1,
        smoothWheel: true,
        syncTouch: false,
        touchMultiplier: 1,
        autoRaf: true,
      }}
    >
      {appTree}
    </ReactLenis>
  );
}
