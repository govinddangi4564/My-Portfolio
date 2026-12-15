import { useRef, useMemo, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useInView } from "framer-motion";
import {
  Float,
  OrbitControls,
  Text,
  Billboard,
  Html,
  MeshDistortMaterial,
  Sparkles as DreiSparkles,
} from "@react-three/drei";
import * as THREE from "three";
import {
  FaJava,
  FaReact,
  FaPython,
  FaDocker,
  FaGitAlt,
} from "react-icons/fa";
import {
  SiSpringboot,
  SiHibernate,
  SiApachekafka,
  SiPostman,
  SiMysql,
  SiPostgresql,
  SiRedis,
  SiJsonwebtokens,
  SiGooglegemini,
} from "react-icons/si";
import { TbApi } from "react-icons/tb";
import { FlaskConical } from "lucide-react";

const getColors = (theme) => ({
  accent: theme === "light" ? "#059669" : "#10b981",
  accent2: theme === "light" ? "#0284c7" : "#38bdf8",
  text: theme === "light" ? "#0f172a" : "#f4f6fa",
  outline: theme === "light" ? "#f8fafc" : "#090b10",
  tileBg:
    theme === "light" ? "rgba(255, 255, 255, 0.94)" : "rgba(11, 16, 26, 0.92)",
  tileBorder:
    theme === "light" ? "rgba(15, 23, 42, 0.14)" : "rgba(255, 255, 255, 0.14)",
  tileShadow:
    theme === "light"
      ? "0 6px 18px rgba(15, 23, 42, 0.1)"
      : "0 8px 22px rgba(0, 0, 0, 0.55)",
  kafkaColor: theme === "light" ? "#1e293b" : "#e2e8f0",
  labelShadow:
    theme === "light"
      ? "0 1px 4px rgba(255, 255, 255, 0.9)"
      : "0 2px 6px rgba(0, 0, 0, 0.95)",
});

function CentralCore({ colors, mouse, lightMode = false }) {
  const coreRef = useRef();
  const glowRef = useRef();

  useFrame((state) => {
    if (coreRef.current) {
      coreRef.current.rotation.y =
        state.clock.elapsedTime * 0.25 + mouse.current.x * 0.4;
      coreRef.current.rotation.x = mouse.current.y * 0.25;
    }
    if (glowRef.current) {
      glowRef.current.scale.setScalar(
        1 + Math.sin(state.clock.elapsedTime * 1.9) * 0.05
      );
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.45} floatIntensity={0.85}>
      <group ref={coreRef}>
        <mesh ref={glowRef} scale={1.36}>
          <sphereGeometry args={[0.72, lightMode ? 16 : 24, lightMode ? 16 : 24]} />
          <meshBasicMaterial color={colors.accent} transparent opacity={0.1} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.68, lightMode ? 1 : 2]} />
          {lightMode ? (
            <meshStandardMaterial
              color={colors.accent}
              emissive={colors.accent}
              emissiveIntensity={0.48}
              roughness={0.22}
              metalness={0.78}
            />
          ) : (
            <MeshDistortMaterial
              color={colors.accent}
              emissive={colors.accent}
              emissiveIntensity={0.58}
              roughness={0.14}
              metalness={0.86}
              distort={0.2}
              speed={2.4}
            />
          )}
        </mesh>
        <mesh scale={0.9}>
          <icosahedronGeometry args={[0.74, 1]} />
          <meshStandardMaterial
            color={colors.accent2}
            wireframe
            transparent
            opacity={0.48}
          />
        </mesh>
        <Billboard>
          <Text
            position={[0, 0, 0.95]}
            fontSize={lightMode ? 0.22 : 0.2}
            color={colors.text}
            outlineWidth={0.032}
            outlineColor={colors.outline}
          >
            Systems Core
          </Text>
        </Billboard>
      </group>
    </Float>
  );
}

function ConnectingThread({ end, color }) {
  const lineGeo = useMemo(() => {
    const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...end)];
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [end]);

  useEffect(() => () => lineGeo.dispose(), [lineGeo]);

  return (
    <line geometry={lineGeo}>
      <lineBasicMaterial color={color} transparent opacity={0.2} />
    </line>
  );
}

function SkillNode({
  text,
  threadColor,
  position,
  colors,
  IconComponent,
  iconColor,
  labelColor,
  compact,
}) {
  const anchorRef = useRef();
  const badgeRef = useRef();
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const lastRef = useRef({ scale: -1, opacity: -1 });

  useFrame(({ camera }) => {
    if (!anchorRef.current || !badgeRef.current) return;
    anchorRef.current.getWorldPosition(worldPos);
    const dist = camera.position.distanceTo(worldPos);
    const t = THREE.MathUtils.clamp((16.5 - dist) / 7.5, 0, 1);
    const scale = compact ? 0.66 + t * 0.28 : 0.72 + t * 0.34;
    const opacity = 0.54 + t * 0.46;
    if (Math.abs(scale - lastRef.current.scale) > 0.008) {
      lastRef.current.scale = scale;
      badgeRef.current.style.transform = `scale(${scale.toFixed(3)})`;
    }
    if (Math.abs(opacity - lastRef.current.opacity) > 0.015) {
      lastRef.current.opacity = opacity;
      badgeRef.current.style.opacity = opacity.toFixed(2);
    }
  });

  return (
    <group>
      <ConnectingThread end={position} color={threadColor} />
      <group ref={anchorRef} position={position}>
        <Html
          center
          style={{ pointerEvents: "none", userSelect: "none" }}
          zIndexRange={[10, 0]}
        >
          <div
            ref={badgeRef}
            className="flex flex-col items-center gap-0.5 sm:gap-1 will-change-transform"
          >
            <div
              className={`${
                compact ? "w-8 h-8 rounded-lg" : "w-10 h-10 rounded-xl"
              } flex items-center justify-center`}
              style={{
                background: colors.tileBg,
                border: `1px solid ${colors.tileBorder}`,
                boxShadow: colors.tileShadow,
              }}
            >
              <IconComponent size={compact ? 16 : 20} color={iconColor} />
            </div>
            <span
              className={`font-mono ${
                compact ? "text-[8.5px]" : "text-[10px]"
              } font-bold whitespace-nowrap tracking-tight`}
              style={{
                color: labelColor,
                textShadow: colors.labelShadow,
              }}
            >
              {text}
            </span>
          </div>
        </Html>
      </group>
    </group>
  );
}

function OrbitShell({
  skills,
  radius,
  yAmplitude,
  yPattern,
  tilt,
  speed,
  phase = 0,
  colors,
  compact,
}) {
  const shellRef = useRef();

  useFrame((_, delta) => {
    if (shellRef.current) {
      shellRef.current.rotation.y += delta * speed;
    }
  });

  return (
    <group rotation={tilt}>
      <group ref={shellRef}>
        {skills.map((skill, i) => {
          const angle = phase + (i / skills.length) * Math.PI * 2;
          const y = yPattern[i % yPattern.length] * yAmplitude;
          const pos = [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
          return (
            <SkillNode
              key={skill.text}
              {...skill}
              position={pos}
              colors={colors}
              compact={compact}
            />
          );
        })}
      </group>
    </group>
  );
}

function OrbitingSkills({ colors, compact }) {
  const innerSkills = useMemo(
    () => [
      { text: "Java", threadColor: colors.accent, iconColor: "#e76f51", labelColor: colors.accent, IconComponent: FaJava },
      { text: "Spring Boot", threadColor: colors.accent2, iconColor: "#6db33f", labelColor: colors.accent2, IconComponent: SiSpringboot },
      { text: "Hibernate", threadColor: colors.accent, iconColor: "#b5a642", labelColor: colors.accent, IconComponent: SiHibernate },
      { text: "Microservices", threadColor: colors.accent2, iconColor: "#38bdf8", labelColor: colors.accent2, IconComponent: TbApi },
      { text: "MySQL", threadColor: colors.accent, iconColor: "#4479a1", labelColor: colors.accent, IconComponent: SiMysql },
      { text: "PostgreSQL", threadColor: colors.accent2, iconColor: "#336791", labelColor: colors.accent2, IconComponent: SiPostgresql },
      { text: "React", threadColor: colors.accent, iconColor: "#61dafb", labelColor: colors.accent, IconComponent: FaReact },
      { text: "Gemini AI", threadColor: colors.accent2, iconColor: "#38bdf8", labelColor: colors.accent2, IconComponent: SiGooglegemini },
    ],
    [colors.accent, colors.accent2]
  );

  const outerSkills = useMemo(
    () => [
      { text: "Kafka", threadColor: colors.accent, iconColor: colors.kafkaColor, labelColor: colors.accent, IconComponent: SiApachekafka },
      { text: "Redis", threadColor: colors.accent2, iconColor: "#dc382d", labelColor: colors.accent2, IconComponent: SiRedis },
      { text: "JWT", threadColor: colors.accent, iconColor: "#a78bfa", labelColor: colors.accent, IconComponent: SiJsonwebtokens },
      { text: "Docker", threadColor: colors.accent2, iconColor: "#2496ed", labelColor: colors.accent2, IconComponent: FaDocker },
      { text: "Postman", threadColor: colors.accent, iconColor: "#ff6c37", labelColor: colors.accent, IconComponent: SiPostman },
      { text: "JUnit", threadColor: colors.accent2, iconColor: "#3b82f6", labelColor: colors.accent2, IconComponent: FlaskConical },
      { text: "Git", threadColor: colors.accent, iconColor: "#f05032", labelColor: colors.accent, IconComponent: FaGitAlt },
      { text: "Python", threadColor: colors.accent2, iconColor: "#facc15", labelColor: colors.accent2, IconComponent: FaPython },
    ],
    [colors.accent, colors.accent2, colors.kafkaColor]
  );

  return (
    <group>
      <OrbitShell
        skills={innerSkills}
        radius={compact ? 2.45 : 2.65}
        yAmplitude={compact ? 0.78 : 0.85}
        yPattern={[0.6, -0.7, 0.9, -0.4]}
        tilt={[0.14, 0, -0.08]}
        speed={0.18}
        phase={0}
        colors={colors}
        compact={compact}
      />
      <OrbitShell
        skills={outerSkills}
        radius={compact ? 3.55 : 3.85}
        yAmplitude={compact ? 1.4 : 1.55}
        yPattern={[-0.75, 0.85, -0.35, 0.95]}
        tilt={[-0.18, 0, 0.14]}
        speed={-0.12}
        phase={Math.PI / 8}
        colors={colors}
        compact={compact}
      />
    </group>
  );
}

function OrbitRings({ colors, compact }) {
  const ref = useRef();

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.02;
      ref.current.rotation.y += delta * 0.032;
      ref.current.rotation.z += delta * 0.015;
    }
  });

  const rings = compact
    ? [
        { r: 2.45, rot: [Math.PI / 3, 0.2, 0], color: colors.accent },
        { r: 3.1, rot: [-Math.PI / 4, 0.55, 0.35], color: colors.accent2 },
        { r: 3.65, rot: [Math.PI / 2.5, -0.45, 0.75], color: colors.accent },
      ]
    : [
        { r: 2.65, rot: [Math.PI / 3, 0.2, 0], color: colors.accent },
        { r: 3.15, rot: [-Math.PI / 4, 0.55, 0.35], color: colors.accent2 },
        { r: 3.7, rot: [Math.PI / 2.5, -0.45, 0.75], color: colors.accent },
        { r: 4.15, rot: [-Math.PI / 6, 0.8, -0.25], color: colors.accent2 },
      ];

  return (
    <group ref={ref}>
      {rings.map((ring, i) => (
        <mesh key={i} rotation={ring.rot}>
          <torusGeometry args={[ring.r, 0.009, 10, compact ? 56 : 88]} />
          <meshBasicMaterial color={ring.color} transparent opacity={0.22} />
        </mesh>
      ))}
    </group>
  );
}

function createParticles(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin((i + 1) * 78.233) * 43758.5453;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin((i + 2) * 45.164) * 43758.5453;
    const r3 = s3 - Math.floor(s3);
    const s4 = Math.sin((i + 3) * 93.387) * 43758.5453;
    const r4 = s4 - Math.floor(s4);
    const t = r1 * Math.PI * 2;
    const rad = 1.3 + r2 * 3.6;
    out.push({
      base: [Math.cos(t) * rad, (r3 - 0.5) * 5, Math.sin(t) * rad],
      phase: r4 * Math.PI * 2,
      speed: 0.25 + r1 * 0.45,
      amp: 0.25 + r2 * 0.45,
      scale: 0.02 + r1 * 0.032,
    });
  }
  return out;
}

function DataParticles({ count = 42, colors }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => createParticles(count), [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const elapsed = clock.elapsedTime;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const t = elapsed * p.speed + p.phase;
      dummy.position.set(
        p.base[0] + Math.cos(t) * p.amp,
        p.base[1] + Math.sin(t) * p.amp,
        p.base[2] + Math.cos(t * 0.8) * p.amp
      );
      dummy.rotation.set(t, t * 0.7, t * 0.5);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color={colors.accent2} wireframe transparent opacity={0.55} />
    </instancedMesh>
  );
}

function Scene({ theme, lightMode, mouse }) {
  const colors = getColors(theme);
  return (
    <>
      <ambientLight intensity={theme === "light" ? 0.65 : 0.4} />
      <pointLight position={[8, 8, 8]} intensity={1.35} color={colors.accent2} />
      <pointLight position={[-8, -4, -6]} intensity={1.0} color={colors.accent} />
      <CentralCore colors={colors} mouse={mouse} lightMode={lightMode} />
      <OrbitingSkills colors={colors} compact={lightMode} />
      <OrbitRings colors={colors} compact={lightMode} />
      <DataParticles count={lightMode ? 18 : 42} colors={colors} />
      {!lightMode && (
        <DreiSparkles
          count={26}
          scale={8.5}
          size={1.4}
          speed={0.25}
          color={colors.accent2}
          opacity={0.48}
        />
      )}
    </>
  );
}

export default function HeroCanvas({ theme, lightMode = false, fallback = null }) {
  const mouse = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const rectRef = useRef(null);
  const cleanupRef = useRef(null);
  const [contextLost, setContextLost] = useState(false);
  const isInView = useInView(containerRef, { margin: "120px" });

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  if (contextLost && fallback) {
    return fallback;
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full relative cursor-grab active:cursor-grabbing rounded-3xl overflow-hidden glass-panel"
      style={{ touchAction: "pan-y" }}
      onPointerEnter={() => {
        if (containerRef.current) {
          rectRef.current = containerRef.current.getBoundingClientRect();
        }
      }}
      onMouseMove={(e) => {
        const rect = rectRef.current || e.currentTarget.getBoundingClientRect();
        mouse.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
    >
      <Canvas
        frameloop={isInView ? "always" : "never"}
        camera={{ position: [0, 0, lightMode ? 13.0 : 12.2], fov: 42 }}
        dpr={lightMode ? [1, 1.25] : [1, 1.5]}
        gl={{
          antialias: !lightMode,
          alpha: true,
          powerPreference: lightMode ? "default" : "high-performance",
        }}
        style={{ touchAction: "pan-y" }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (event) => {
            event.preventDefault();
            setContextLost(true);
          };
          const handleRestored = () => {
            setContextLost(false);
          };
          canvas.addEventListener("webglcontextlost", handleLost, false);
          canvas.addEventListener("webglcontextrestored", handleRestored, false);
          cleanupRef.current = () => {
            canvas.removeEventListener("webglcontextlost", handleLost, false);
            canvas.removeEventListener("webglcontextrestored", handleRestored, false);
          };
        }}
      >
        <Suspense fallback={null}>
          <Scene theme={theme} lightMode={lightMode} mouse={mouse} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={lightMode ? 0.55 : 0.7}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
