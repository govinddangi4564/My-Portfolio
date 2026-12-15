import { useEffect, useRef } from "react";

const DESKTOP_PARTICLE_COUNT = 85;
const TABLET_PARTICLE_COUNT = 38;
const MOBILE_PARTICLE_COUNT = 16;

function parseHex(color) {
  if (!color) return { r: 56, g: 189, b: 248 };
  const value = color.trim();
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    const fullHex =
      hex.length === 3
        ? hex
            .split("")
            .map((char) => char + char)
            .join("")
        : hex;
    const int = Number.parseInt(fullHex, 16);
    if (!Number.isNaN(int)) {
      return {
        r: (int >> 16) & 255,
        g: (int >> 8) & 255,
        b: int & 255,
      };
    }
  }
  return { r: 56, g: 189, b: 248 };
}

export default function ParticleGridBackground({ theme, lightMode = false }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);
  const isVisibleRef = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let lastTime = 0;

    const computedStyles = getComputedStyle(document.documentElement);
    const accentHex =
      computedStyles.getPropertyValue("--accent").trim() ||
      (theme === "light" ? "#0284c7" : "#38bdf8");
    const textHex =
      computedStyles.getPropertyValue("--text").trim() ||
      (theme === "light" ? "#0f172a" : "#f4f6fa");

    const accentRGB = parseHex(accentHex);
    const dotRGB = theme === "light" ? accentRGB : parseHex(textHex);
    const dotAlpha = (a) => `rgba(${dotRGB.r},${dotRGB.g},${dotRGB.b},${a})`;

    const isMobileDevice = window.innerWidth < 768 || lightMode;

    const buildParticles = () => {
      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
      const count = reduceMotion.matches
        ? 14
        : isMobile
          ? MOBILE_PARTICLE_COUNT
          : isTablet
            ? TABLET_PARTICLE_COUNT
            : DESKTOP_PARTICLE_COUNT;

      particlesRef.current = Array.from({ length: count }, (_, index) => {
        const isAccent = index % 8 === 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: isAccent
            ? theme === "light"
              ? 1.5
              : 1.8
            : theme === "light"
              ? 0.9
              : 1.0,
          vx: (Math.random() - 0.5) * 0.055,
          vy: (Math.random() - 0.5) * 0.055,
          isAccent,
          depth: Math.random(),
        };
      });
    };

    const drawFrame = (delta) => {
      context.clearRect(0, 0, width, height);

      if (!isMobileDevice) {
        context.lineWidth = 1;
        context.beginPath();
        context.strokeStyle =
          theme === "light"
            ? "rgba(2, 132, 199, 0.05)"
            : "rgba(56, 189, 248, 0.05)";
        context.arc(
          width * 0.85,
          height * 0.35,
          width * 0.42,
          Math.PI * 1.02,
          Math.PI * 1.85
        );
        context.stroke();
      }

      const particles = particlesRef.current;
      const allowMotion = !reduceMotion.matches;

      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i];
        if (allowMotion && delta > 0) {
          particle.x += particle.vx * delta;
          particle.y += particle.vy * delta;
        }

        if (particle.x < -10) particle.x = width + 10;
        if (particle.x > width + 10) particle.x = -10;
        if (particle.y < -10) particle.y = height + 10;
        if (particle.y > height + 10) particle.y = -10;

        const opacity = particle.isAccent
          ? theme === "light"
            ? 0.3
            : 0.55
          : theme === "light"
            ? 0.14 + particle.depth * 0.1
            : 0.2 + particle.depth * 0.15;

        context.beginPath();
        context.fillStyle = particle.isAccent
          ? `rgba(${accentRGB.r},${accentRGB.g},${accentRGB.b},${opacity})`
          : dotAlpha(opacity);
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = isMobileDevice ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      buildParticles();
      drawFrame(0);
    };

    let isScrolling = false;
    let scrollTimeout = null;

    const handleScroll = () => {
      if (!isMobileDevice) return;
      isScrolling = true;
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isScrolling = false;
      }, 150);
    };

    const draw = (time = 0) => {
      if (reduceMotion.matches) return;

      if (!isVisibleRef.current || isScrolling) {
        rafRef.current = window.requestAnimationFrame(draw);
        return;
      }

      const delta = Math.min(time - lastTime, 32);
      lastTime = time;
      drawFrame(delta);

      rafRef.current = window.requestAnimationFrame(draw);
    };

    const handleVisibilityChange = () => {
      isVisibleRef.current = !document.hidden;
    };

    resize();
    if (!reduceMotion.matches) {
      rafRef.current = window.requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (scrollTimeout) clearTimeout(scrollTimeout);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [theme, lightMode]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <div className="ambient-spotlight absolute inset-0" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <canvas ref={canvasRef} className="relative h-full w-full" />
    </div>
  );
}
