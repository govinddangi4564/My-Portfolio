import { useRef, useEffect, useMemo, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, Text, Float, Sparkles } from "@react-three/drei";
import { useInView } from "framer-motion";
import * as THREE from "three";

const PROJECT_COLORS = ["#38bdf8", "#10b981", "#60a5fa", "#22d3ee", "#34d399"];

function ProjectPanel({ project, index, total, selected, onSelect, theme }) {
  const meshRef = useRef();
  const angle = (index / Math.max(total, 1)) * Math.PI * 2;
  const radius = Math.max(3.8, total * 0.42);
  const color = project.color || PROJECT_COLORS[index % PROJECT_COLORS.length];
  const name = project.shortName || project.name;

  useFrame((state) => {
    if (!meshRef.current) return;
    const targetScale = selected ? 1.22 : 1;
    meshRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.1
    );
    meshRef.current.rotation.y = selected
      ? Math.sin(state.clock.elapsedTime * 1.4) * 0.06
      : meshRef.current.rotation.y * 0.9;
  });

  return (
    <group
      position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]}
      rotation={[0, angle, 0]}
    >
      <group ref={meshRef}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelect(index);
          }}
        >
          <RoundedBox args={[2.3, 1.45, 0.12]} radius={0.07} smoothness={2}>
            <meshPhysicalMaterial
              color={
                selected
                  ? color
                  : theme === "light"
                    ? "#e2e8f0"
                    : "#111827"
              }
              emissive={selected ? color : "#000000"}
              emissiveIntensity={selected ? 0.35 : 0}
              metalness={0.5}
              roughness={0.28}
              clearcoat={0.6}
              transparent
              opacity={selected ? 0.95 : 0.85}
            />
          </RoundedBox>
        </mesh>

        <Text
          position={[0, 0.2, 0.09]}
          fontSize={0.18}
          color={selected ? "#090b10" : theme === "light" ? "#0f172a" : "#f4f6fa"}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.95}
          textAlign="center"
        >
          {name}
        </Text>

        <Text
          position={[0, -0.22, 0.09]}
          fontSize={0.1}
          color={selected ? "#0f172a" : color}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.9}
          textAlign="center"
        >
          {project.status === "live" ? "LIVE DEMO" : "COMPLETED"}
        </Text>
      </group>
    </group>
  );
}

function Carousel({ projects, selected, onSelect, theme }) {
  const groupRef = useRef();
  const targetRotation = useRef(0);

  useEffect(() => {
    targetRotation.current = -(selected / Math.max(projects.length, 1)) * Math.PI * 2;
  }, [selected, projects.length]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y +=
      (targetRotation.current - groupRef.current.rotation.y) * delta * 3.2;
  });

  return (
    <group ref={groupRef}>
      {projects.map((project, i) => (
        <ProjectPanel
          key={project.id}
          project={project}
          index={i}
          total={projects.length}
          selected={selected === i}
          onSelect={onSelect}
          theme={theme}
        />
      ))}
    </group>
  );
}

function Scene({ projects, selected, onSelect, theme, lightMode }) {
  const { gl } = useThree();
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = gl.domElement;
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 0.5,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 0.25,
      };
    };
    canvas.addEventListener("mousemove", onMove, { passive: true });
    return () => canvas.removeEventListener("mousemove", onMove);
  }, [gl]);

  const camZ = Math.max(9.5, projects.length * 0.95);

  useFrame((state) => {
    state.camera.position.x += (mouse.current.x * 2 - state.camera.position.x) * 0.05;
    state.camera.position.y +=
      (-mouse.current.y * 1.4 + 0.55 - state.camera.position.y) * 0.05;
    state.camera.position.z += (camZ - state.camera.position.z) * 0.05;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={theme === "light" ? 0.85 : 0.45} />
      <pointLight position={[6, 6, 6]} intensity={1.3} color="#38bdf8" />
      <pointLight position={[-6, -3, 4]} intensity={0.9} color="#10b981" />

      <Float speed={2} floatIntensity={0.45}>
        <mesh>
          <icosahedronGeometry args={[0.6, 2]} />
          <meshStandardMaterial
            color={theme === "light" ? "#0284c7" : "#38bdf8"}
            wireframe
            transparent
            opacity={0.45}
          />
        </mesh>
      </Float>

      <Carousel
        projects={projects}
        selected={selected}
        onSelect={onSelect}
        theme={theme}
      />

      {!lightMode && (
        <Sparkles
          count={28}
          scale={12}
          size={1.6}
          speed={0.3}
          color="#38bdf8"
          opacity={0.35}
        />
      )}
    </>
  );
}

export default function ProjectsShowcase3D({
  projects,
  selected,
  onSelect,
  theme,
  lightMode = false,
}) {
  const displayProjects = useMemo(() => projects, [projects]);
  const containerRef = useRef(null);
  const cleanupRef = useRef(null);
  const [contextLost, setContextLost] = useState(false);
  const isInView = useInView(containerRef, { margin: "120px" });

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center font-mono text-xs text-muted px-4 text-center">
        3D preview paused — WebGL context was reset by your browser. Switch to Grid view or refresh.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full cursor-grab active:cursor-grabbing"
      style={{ touchAction: "pan-y" }}
    >
      <Canvas
        frameloop={isInView ? "always" : "never"}
        camera={{ position: [0, 0.55, 11], fov: 44 }}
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
          const handleRestored = () => setContextLost(false);
          canvas.addEventListener("webglcontextlost", handleLost, false);
          canvas.addEventListener("webglcontextrestored", handleRestored, false);
          cleanupRef.current = () => {
            canvas.removeEventListener("webglcontextlost", handleLost, false);
            canvas.removeEventListener("webglcontextrestored", handleRestored, false);
          };
        }}
      >
        <Scene
          projects={displayProjects}
          selected={selected}
          onSelect={onSelect}
          theme={theme}
          lightMode={lightMode}
        />
      </Canvas>
      <p className="absolute top-3 right-3 font-mono text-[0.6rem] uppercase tracking-wider text-dimmed pointer-events-none">
        Click a panel to focus
      </p>
    </div>
  );
}
