import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { WebGLErrorBoundary, hasWebGLSupport } from './WebGLErrorBoundary';

interface GiftBox3DProps {
  isLocked?: boolean;
  isOpening?: boolean;
  isRevealed?: boolean;
  onClick?: () => void;
  heightClass?: string;
}

function GiftBoxMesh({
  isLocked = true,
  isOpening = false,
  isRevealed = false,
}: {
  isLocked?: boolean;
  isOpening?: boolean;
  isRevealed?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const lockRef = useRef<THREE.Group>(null);
  const burstRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (groupRef.current) {
      if (isLocked && !isOpening && !isRevealed) {
        groupRef.current.rotation.z = Math.sin(t * 1.9) * 0.035;
        groupRef.current.rotation.y = Math.sin(t * 0.55) * 0.35;
      } else {
        groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, 0, dt * 5);
        groupRef.current.rotation.y += dt * 0.42;
      }
    }

    if (lidRef.current) {
      const targetY = isRevealed || isOpening ? 1.55 : 0.78;
      const targetRotZ = isRevealed || isOpening ? -0.36 : 0;
      const targetX = isRevealed || isOpening ? -0.34 : 0;
      lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, targetY, dt * 5);
      lidRef.current.rotation.z = THREE.MathUtils.lerp(lidRef.current.rotation.z, targetRotZ, dt * 5);
      lidRef.current.position.x = THREE.MathUtils.lerp(lidRef.current.position.x, targetX, dt * 5);
    }

    if (lockRef.current) {
      lockRef.current.rotation.y = t * 0.75;
      lockRef.current.visible = isLocked && !isRevealed && !isOpening;
    }

    if (burstRef.current) {
      burstRef.current.rotation.y = -t * 0.9;
      const targetScale = isRevealed || isOpening ? 1.18 : 0.01;
      burstRef.current.scale.setScalar(
        THREE.MathUtils.lerp(burstRef.current.scale.x, targetScale, dt * 5)
      );
    }
  });

  const starPositions = useMemo(() => {
    return Array.from({ length: 12 }).map((_, idx) => {
      const angle = (idx / 12) * Math.PI * 2;
      const radius = 0.78 + (idx % 3) * 0.3;
      return [
        Math.cos(angle) * radius,
        0.95 + (idx % 4) * 0.25,
        Math.sin(angle) * radius,
      ] as [number, number, number];
    });
  }, []);

  return (
    <Float speed={1.6} rotationIntensity={0.18} floatIntensity={0.38}>
      <group ref={groupRef} position={[0, -0.25, 0]}>
        {/* Cream Gift Base */}
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[1.55, 1.32, 1.55]} />
          <meshStandardMaterial color="#F6EDE0" roughness={0.32} metalness={0.08} />
        </mesh>

        {/* Champagne Gold Base Trim */}
        <mesh position={[0, -0.63, 0]}>
          <boxGeometry args={[1.62, 0.1, 1.62]} />
          <meshStandardMaterial color="#FFD166" emissive="#FB8500" emissiveIntensity={0.3} metalness={0.65} roughness={0.22} />
        </mesh>

        {/* Crimson Cross Ribbons */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.6, 1.34, 0.26]} />
          <meshStandardMaterial color="#C82323" roughness={0.25} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.26, 1.34, 1.6]} />
          <meshStandardMaterial color="#C82323" roughness={0.25} metalness={0.18} />
        </mesh>

        {/* Lid + Golden Bow */}
        <group ref={lidRef} position={[0, 0.78, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.7, 0.3, 1.7]} />
            <meshStandardMaterial color="#FCF9F2" roughness={0.28} metalness={0.08} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.74, 0.32, 0.28]} />
            <meshStandardMaterial color="#C82323" roughness={0.25} metalness={0.18} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.28, 0.32, 1.74]} />
            <meshStandardMaterial color="#C82323" roughness={0.25} metalness={0.18} />
          </mesh>

          <mesh position={[-0.26, 0.3, 0]} rotation={[0, 0, 0.45]}>
            <torusGeometry args={[0.24, 0.082, 16, 28]} />
            <meshStandardMaterial color="#FFD166" emissive="#FB8500" emissiveIntensity={0.55} metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[0.26, 0.3, 0]} rotation={[0, 0, -0.45]}>
            <torusGeometry args={[0.24, 0.082, 16, 28]} />
            <meshStandardMaterial color="#FFD166" emissive="#FB8500" emissiveIntensity={0.55} metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.14, 18, 18]} />
            <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.8} metalness={0.8} roughness={0.15} />
          </mesh>
        </group>

        {/* Golden Lock Ring */}
        <group ref={lockRef} position={[0, 0.05, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.28, 0.042, 14, 52]} />
            <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.95} metalness={0.85} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.12, 1.28]}>
            <boxGeometry args={[0.34, 0.28, 0.12]} />
            <meshStandardMaterial color="#FFD166" emissive="#FB8500" emissiveIntensity={0.7} metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.3, 1.28]}>
            <torusGeometry args={[0.11, 0.032, 12, 22, Math.PI]} />
            <meshStandardMaterial color="#FFE18C" emissive="#FFD166" emissiveIntensity={0.85} metalness={0.85} roughness={0.15} />
          </mesh>
        </group>

        {/* Golden Star Burst */}
        <group ref={burstRef}>
          {starPositions.map((pos, i) => (
            <mesh key={i} position={pos}>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial
                color="#FFD166"
                emissive="#FFD166"
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  );
}

function FallbackGiftBoxSVG({
  isLocked,
  isRevealed,
  onClick,
}: {
  isLocked?: boolean;
  isRevealed?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#1C2541] to-[#0B132B] p-6"
    >
      <svg viewBox="0 0 120 120" className="h-36 w-36 drop-shadow-[0_0_24px_rgba(255,209,102,0.45)]">
        <rect x="20" y="48" width="80" height="58" rx="10" fill="#F4E8D2" stroke="#987054" strokeWidth="4" />
        <rect x="52" y="48" width="16" height="58" fill="#D62828" />
        <rect x="20" y="70" width="80" height="14" fill="#D62828" />
        <g transform={isRevealed ? 'translate(-6,-18) rotate(-10 60 40)' : ''}>
          <rect x="14" y="34" width="92" height="18" rx="6" fill="#F8F7F1" stroke="#987054" strokeWidth="4" />
          <path d="M58 34 C40 12, 22 22, 42 34 Z" fill="#FFD166" stroke="#987054" strokeWidth="3" />
          <path d="M62 34 C80 12, 98 22, 78 34 Z" fill="#FFD166" stroke="#987054" strokeWidth="3" />
        </g>
        {isLocked && !isRevealed && (
          <circle cx="60" cy="77" r="11" fill="#FFD166" stroke="#2A160B" strokeWidth="3" />
        )}
      </svg>
    </button>
  );
}

export default function GiftBox3D({
  isLocked = true,
  isOpening = false,
  isRevealed = false,
  onClick,
  heightClass = 'h-72 sm:h-80',
}: GiftBox3DProps) {
  const canWebGL = useMemo(() => hasWebGLSupport(), []);
  const fallback = <FallbackGiftBoxSVG isLocked={isLocked} isRevealed={isRevealed} onClick={onClick} />;

  return (
    <div
      onClick={onClick}
      className={`relative w-full ${heightClass} cursor-pointer overflow-hidden rounded-2xl border border-[#E6BC78]/45 bg-gradient-to-b from-[#1C2541] via-[#131C36] to-[#0B132B] shadow-inner`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(255,209,102,0.2),transparent_65%)]"
      />

      {canWebGL ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Canvas camera={{ position: [0, 1.35, 4.1], fov: 42 }} dpr={[1, 1.75]}>
            <ambientLight intensity={0.75} color="#DCECF5" />
            <pointLight position={[3, 4, 3]} intensity={2.2} color="#FFD166" />
            <pointLight position={[-3, 2, -2]} intensity={1.1} color="#FB8500" />
            <Sparkles count={40} scale={4.2} size={2.6} speed={0.4} color="#FFD166" />
            <GiftBoxMesh isLocked={isLocked} isOpening={isOpening} isRevealed={isRevealed} />
            <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.08} maxPolarAngle={Math.PI / 1.8} minPolarAngle={Math.PI / 4} />
            <EffectComposer>
              <Bloom luminanceThreshold={0.78} mipmapBlur intensity={0.78} />
            </EffectComposer>
          </Canvas>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#E6BC78]/45 bg-[#0B132B]/85 px-3.5 py-1 text-[11px] font-semibold text-[#FFD166] backdrop-blur-sm whitespace-nowrap">
        {isRevealed ? 'Drag to rotate 3D Gift Box' : 'Drag to orbit • Click to Unwrap'}
      </div>
    </div>
  );
}
