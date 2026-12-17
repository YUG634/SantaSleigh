import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { WebGLErrorBoundary, hasWebGLSupport } from './WebGLErrorBoundary';

function DioramaMesh({ tilt }: { tilt: { x: number; y: number } }) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    if (!rootRef.current) return;
    const idleYaw = Math.sin(t * 0.45) * 0.18 + 0.35;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      tilt.x * 0.45 + idleYaw,
      dt * 3.5
    );
    rootRef.current.rotation.x = THREE.MathUtils.lerp(
      rootRef.current.rotation.x,
      tilt.y * 0.22 + 0.15,
      dt * 3.5
    );
  });

  return (
    <group ref={rootRef} position={[0, -0.3, 0]}>
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[1.65, 1.45, 0.36, 20]} />
        <meshStandardMaterial color="#DCECF5" roughness={0.65} />
      </mesh>
      <mesh position={[0, -0.58, 0]}>
        <cylinderGeometry args={[1.45, 1.1, 0.25, 20]} />
        <meshStandardMaterial color="#4A2C2A" roughness={0.75} />
      </mesh>

      <mesh position={[-0.35, 0.16, 0.1]}>
        <boxGeometry args={[0.92, 0.68, 0.82]} />
        <meshStandardMaterial color="#6F4518" roughness={0.7} />
      </mesh>
      <mesh position={[-0.35, 0.72, 0.1]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.82, 0.56, 4]} />
        <meshStandardMaterial color="#F8F7F1" roughness={0.5} />
      </mesh>
      <mesh position={[-0.35, 0.18, 0.52]}>
        <boxGeometry args={[0.26, 0.26, 0.04]} />
        <meshStandardMaterial color="#FFD166" emissive="#FB8500" emissiveIntensity={1.45} toneMapped={false} />
      </mesh>
      <mesh position={[0.12, 0.18, 0.1]}>
        <boxGeometry args={[0.04, 0.24, 0.26]} />
        <meshStandardMaterial color="#FFD166" emissive="#FB8500" emissiveIntensity={1.45} toneMapped={false} />
      </mesh>

      <group position={[0.68, 0.02, -0.25]}>
        <mesh position={[0, 0.28, 0]}>
          <coneGeometry args={[0.42, 0.8, 9]} />
          <meshStandardMaterial color="#2D6A4F" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <coneGeometry args={[0.3, 0.62, 9]} />
          <meshStandardMaterial color="#456957" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.96, 0]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      </group>

      <group position={[0.55, -0.04, 0.55]} scale={0.72}>
        <mesh position={[0, 0.28, 0]}>
          <coneGeometry args={[0.42, 0.8, 9]} />
          <meshStandardMaterial color="#2D6A4F" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <coneGeometry args={[0.3, 0.62, 9]} />
          <meshStandardMaterial color="#F8F7F1" roughness={0.5} />
        </mesh>
      </group>

      <Sparkles count={28} scale={3.2} size={2.2} speed={0.32} color="#F8F7F1" />
    </group>
  );
}

export default function VillageDiorama3D({ heightClass = 'h-48' }: { heightClass?: string }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const canWebGL = useMemo(() => hasWebGLSupport(), []);

  const fallback = (
    <div className={`flex ${heightClass} w-full items-center justify-center rounded-2xl bg-[#1C2541] text-xs font-semibold text-[#FFD166]`}>
      Interactive 3D Winter Village
    </div>
  );

  if (!canWebGL) return fallback;

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        setTilt({ x, y });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className={`relative w-full ${heightClass} overflow-hidden rounded-2xl border border-[#987054]/45 bg-gradient-to-b from-[#1C2541] to-[#0B132B]`}
    >
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas camera={{ position: [0, 1.3, 3.7], fov: 40 }} dpr={[1, 1.6]}>
          <ambientLight intensity={0.7} color="#DCECF5" />
          <pointLight position={[2, 3, 2]} intensity={1.8} color="#FFD166" />
          <DioramaMesh tilt={tilt} />
          <EffectComposer>
            <Bloom luminanceThreshold={0.8} mipmapBlur intensity={0.7} />
          </EffectComposer>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
