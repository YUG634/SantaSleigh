import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { WebGLErrorBoundary, hasWebGLSupport } from './WebGLErrorBoundary';

function SleighModel() {
  const sleighRef = useRef<THREE.Group>(null);
  const deer1Ref = useRef<THREE.Group>(null);
  const deer2Ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (sleighRef.current) {
      // Wide off-screen travel (-7.5 to +7.5) so wrap never pops inside viewport
      const span = 15;
      const loopX = ((t * 1.15) % span) - span / 2;
      sleighRef.current.position.x = loopX;
      sleighRef.current.position.y = Math.sin(t * 1.7) * 0.18 + 0.08;
      sleighRef.current.rotation.z = Math.cos(t * 1.7) * 0.055;
      sleighRef.current.rotation.y = 0.18;
    }

    if (deer1Ref.current) {
      deer1Ref.current.position.y = 0.05 + Math.sin(t * 5.2) * 0.06;
      deer1Ref.current.rotation.z = Math.cos(t * 5.2) * 0.07;
    }
    if (deer2Ref.current) {
      deer2Ref.current.position.y = 0.06 + Math.sin(t * 5.2 + 0.8) * 0.06;
      deer2Ref.current.rotation.z = Math.cos(t * 5.2 + 0.8) * 0.07;
    }
  });

  return (
    <group ref={sleighRef}>
      {/* Sleigh Body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.15, 0.42, 0.64]} />
        <meshStandardMaterial color="#C82323" roughness={0.28} metalness={0.22} />
      </mesh>
      {/* Trim */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[1.18, 0.06, 0.68]} />
        <meshStandardMaterial color="#FFD166" emissive="#FB8500" emissiveIntensity={0.45} metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Sleigh Backrest */}
      <mesh position={[-0.48, 0.34, 0]}>
        <boxGeometry args={[0.2, 0.42, 0.64]} />
        <meshStandardMaterial color="#9E1B1B" roughness={0.35} />
      </mesh>
      {/* Glowing Golden Runners */}
      <mesh position={[0, -0.3, 0.28]}>
        <boxGeometry args={[1.48, 0.065, 0.065]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={1.25} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.3, -0.28]}>
        <boxGeometry args={[1.48, 0.065, 0.065]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={1.25} toneMapped={false} />
      </mesh>
      {/* Gift Sack */}
      <mesh position={[-0.22, 0.38, 0]}>
        <dodecahedronGeometry args={[0.27, 0]} />
        <meshStandardMaterial color="#2D6A4F" roughness={0.5} />
      </mesh>
      {/* Santa */}
      <mesh position={[0.2, 0.42, 0]}>
        <sphereGeometry args={[0.19, 16, 16]} />
        <meshStandardMaterial color="#F8F7F1" roughness={0.4} />
      </mesh>
      <mesh position={[0.2, 0.63, 0]}>
        <coneGeometry args={[0.14, 0.28, 12]} />
        <meshStandardMaterial color="#D62828" roughness={0.35} />
      </mesh>

      {/* Reindeer 1 */}
      <group ref={deer1Ref} position={[1.25, 0.05, 0.14]}>
        <mesh>
          <boxGeometry args={[0.48, 0.24, 0.2]} />
          <meshStandardMaterial color="#987054" roughness={0.5} />
        </mesh>
        <mesh position={[0.24, 0.22, 0]}>
          <boxGeometry args={[0.2, 0.2, 0.18]} />
          <meshStandardMaterial color="#987054" roughness={0.5} />
        </mesh>
      </group>

      {/* Lead Reindeer with Glowing Rudolph Nose */}
      <group ref={deer2Ref} position={[2.05, 0.06, -0.08]}>
        <mesh>
          <boxGeometry args={[0.52, 0.26, 0.22]} />
          <meshStandardMaterial color="#8B5E3C" roughness={0.5} />
        </mesh>
        <mesh position={[0.26, 0.24, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.2]} />
          <meshStandardMaterial color="#8B5E3C" roughness={0.5} />
        </mesh>
        <mesh position={[0.41, 0.24, 0]}>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color="#D62828" emissive="#FF4D4D" emissiveIntensity={2.0} toneMapped={false} />
        </mesh>
      </group>

      {/* Golden Stardust Trail */}
      <Sparkles position={[-1.4, -0.05, 0]} count={40} scale={[2.8, 0.85, 0.85]} size={3} speed={0.5} color="#FFD166" />
    </group>
  );
}

export default function FlyingSleigh3D({ className = 'h-32 w-full' }: { className?: string }) {
  const canWebGL = useMemo(() => hasWebGLSupport(), []);
  if (!canWebGL) return null;

  return (
    <div className={`pointer-events-none ${className}`}>
      <WebGLErrorBoundary fallback={null}>
        <Canvas
          gl={{ alpha: true, antialias: true }}
          camera={{ position: [0, 0.3, 5.2], fov: 38 }}
          dpr={[1, 1.75]}
        >
          <ambientLight intensity={0.85} />
          <pointLight position={[2, 3, 4]} intensity={2} color="#FFD166" />
          <SleighModel />
          <EffectComposer>
            <Bloom luminanceThreshold={0.82} mipmapBlur intensity={0.8} />
          </EffectComposer>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
