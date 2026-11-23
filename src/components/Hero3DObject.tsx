import { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "./theme-provider";

/* ── Light Mode: Glossy Frosted Ceramic & Glass Cube with Electric Blue Core ── */
function DaylightStudioObject({ pointer }: { pointer: { x: number; y: number } }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Smooth idle rotation + cursor reaction
      groupRef.current.rotation.y += delta * 0.4;
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -pointer.y * 0.35 + 0.25,
        4,
        delta
      );
      groupRef.current.rotation.z = THREE.MathUtils.damp(
        groupRef.current.rotation.z,
        pointer.x * 0.3,
        4,
        delta
      );
    }
    if (coreRef.current) {
      // Gentle pulsing of inner electric core
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.2, 0]}>
      {/* Studio Lighting */}
      <ambientLight intensity={1.3} />
      <directionalLight position={[6, 8, 6]} intensity={2.2} color="#ffffff" castShadow />
      <directionalLight position={[-6, -4, -4]} intensity={0.8} color="#93c5fd" />
      <pointLight position={[3, 4, -2]} intensity={1.2} color="#f59e0b" />

      {/* Floating Main Assembly */}
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        {/* Outer Frosted Glass / Ceramic Shell */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.7, 1.7, 1.7]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.82}
            roughness={0.15}
            metalness={0.05}
            transmission={0.65}
            ior={1.45}
            thickness={1.2}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Inner Electric Blue Core Cube */}
        <mesh ref={coreRef} position={[0, 0, 0]}>
          <boxGeometry args={[0.9, 0.9, 0.9]} />
          <meshStandardMaterial
            color="#2563eb"
            emissive="#1d4ed8"
            emissiveIntensity={0.6}
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>

        {/* Inner Core Border Accent */}
        <lineSegments position={[0, 0, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(0.92, 0.92, 0.92)]} />
          <lineBasicMaterial color="#60a5fa" linewidth={2} />
        </lineSegments>

        {/* Outer Edge Highlights */}
        <lineSegments position={[0, 0, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(1.71, 1.71, 1.71)]} />
          <lineBasicMaterial color="#bfdbfe" transparent opacity={0.6} />
        </lineSegments>

        {/* Glossy Studio Floating Pedestal Base */}
        <mesh position={[0, -1.35, 0]}>
          <boxGeometry args={[2.5, 0.18, 2.5]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            roughness={0.2}
            transmission={0.3}
            opacity={0.9}
            transparent
            clearcoat={0.8}
          />
        </mesh>
        <lineSegments position={[0, -1.35, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(2.51, 0.19, 2.51)]} />
          <lineBasicMaterial color="#e2e8f0" transparent opacity={0.8} />
        </lineSegments>

        {/* Sub-Pedestal Tier */}
        <mesh position={[0, -1.5, 0]}>
          <boxGeometry args={[2.8, 0.08, 2.8]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
      </Float>
    </group>
  );
}

/* ── Dark Mode: Glowing Wireframe Hologram Pyramid with Cyber Cyan & Matrix Emerald ── */
function MidnightSystemObject({ pointer }: { pointer: { x: number; y: number } }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef1 = useRef<THREE.Mesh>(null);
  const ringRef2 = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.6;
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -pointer.y * 0.4 + 0.15,
        4,
        delta
      );
      groupRef.current.rotation.z = THREE.MathUtils.damp(
        groupRef.current.rotation.z,
        pointer.x * 0.35,
        4,
        delta
      );
    }
    if (ringRef1.current) {
      ringRef1.current.rotation.x += delta * 0.8;
      ringRef1.current.rotation.y += delta * 0.5;
    }
    if (ringRef2.current) {
      ringRef2.current.rotation.x -= delta * 0.6;
      ringRef2.current.rotation.z += delta * 0.7;
    }
    if (coreRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.12;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.2, 0]}>
      {/* Cyber Lights */}
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 4, 3]} intensity={3.5} color="#22d3ee" distance={10} />
      <pointLight position={[-3, -3, -2]} intensity={2.8} color="#10b981" distance={10} />
      <pointLight position={[0, 0, 0]} intensity={2} color="#06b6d4" distance={5} />

      <Float speed={2.5} rotationIntensity={0.4} floatIntensity={0.6}>
        {/* Hologram Pyramid / Octahedron Wireframe Shell */}
        <mesh position={[0, 0.1, 0]}>
          <octahedronGeometry args={[1.5, 0]} />
          <meshStandardMaterial
            color="#083344"
            transparent
            opacity={0.35}
            roughness={0.1}
            metalness={0.9}
            wireframe={false}
          />
        </mesh>

        {/* Bright Glowing Wireframe Edges (Cyber Cyan) */}
        <lineSegments position={[0, 0.1, 0]}>
          <edgesGeometry args={[new THREE.OctahedronGeometry(1.51, 0)]} />
          <lineBasicMaterial color="#22d3ee" linewidth={2.5} />
        </lineSegments>

        {/* Second Wireframe Cage (Matrix Emerald) */}
        <lineSegments position={[0, 0.1, 0]} rotation={[0, Math.PI / 4, 0]}>
          <edgesGeometry args={[new THREE.OctahedronGeometry(1.2, 0)]} />
          <lineBasicMaterial color="#10b981" transparent opacity={0.7} linewidth={1.5} />
        </lineSegments>

        {/* Pulsing Energy Core */}
        <mesh ref={coreRef} position={[0, 0.1, 0]}>
          <octahedronGeometry args={[0.5, 0]} />
          <meshBasicMaterial color="#22d3ee" wireframe />
        </mesh>

        {/* Rotating Holographic Cyber Ring 1 */}
        <mesh ref={ringRef1} position={[0, 0.1, 0]}>
          <torusGeometry args={[1.9, 0.02, 16, 64]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.65} />
        </mesh>

        {/* Rotating Holographic Cyber Ring 2 */}
        <mesh ref={ringRef2} position={[0, 0.1, 0]}>
          <torusGeometry args={[2.2, 0.015, 16, 64]} />
          <meshBasicMaterial color="#10b981" transparent opacity={0.5} />
        </mesh>

        {/* Ground Projection Ring */}
        <mesh position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 1.8, 32]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
      </Float>
    </group>
  );
}

/* ── Scene Wrapper with Mouse Tracking & OrbitControls ── */
function SceneContent() {
  const { isDark } = useTheme();
  const pointerRef = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    pointerRef.current.x = state.pointer.x;
    pointerRef.current.y = state.pointer.y;
  });

  return (
    <>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        dampingFactor={0.06}
        rotateSpeed={0.65}
        maxPolarAngle={Math.PI / 2 + 0.3}
        minPolarAngle={Math.PI / 4}
      />
      {isDark ? (
        <MidnightSystemObject pointer={pointerRef.current} />
      ) : (
        <DaylightStudioObject pointer={pointerRef.current} />
      )}
    </>
  );
}

/* ── Main Exported Hero 3D Component ── */
export const Hero3DObject = ({ className = "" }: { className?: string }) => {
  return (
    <div className={`relative w-full aspect-square max-w-[420px] sm:max-w-[480px] lg:max-w-[520px] select-none ${className}`}>
      {/* Background Soft Glow */}
      <div className="absolute inset-0 rounded-full blur-[80px] pointer-events-none transition-colors duration-700 opacity-30 dark:opacity-40 bg-blue-400 dark:bg-cyan-500" />

      <Canvas
        camera={{ position: [0, 0, 4.8], fov: 45 }}
        dpr={[1, 1.8]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>

      {/* Orbit Interaction Hint */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 pointer-events-none text-center">
        <span className="text-[10px] font-mono tracking-widest uppercase opacity-40 dark:opacity-50 text-foreground transition-opacity">
          • Drag 3D to Rotate •
        </span>
      </div>
    </div>
  );
};

export default Hero3DObject;
