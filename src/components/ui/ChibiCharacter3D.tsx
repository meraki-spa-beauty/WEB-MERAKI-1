import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, ContactShadows } from '@react-three/drei';
import type * as THREE from 'three';

function ChibiAvatar({ type }: { type: 'select' | 'schedule' | 'relax' }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t * 0.8) * 0.25;
    groupRef.current.position.y = Math.sin(t * 1.5) * 0.08;
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
        {/* Head */}
        <mesh position={[0, 0.45, 0]}>
          <sphereGeometry args={[0.7, 32, 32]} />
          <meshStandardMaterial color="#FCE5CD" roughness={0.4} />
        </mesh>

        {/* Hair / Botanical Crown */}
        {type === 'select' && (
          <group position={[0, 0.9, 0]}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.65, 16, 16]} />
              <meshStandardMaterial color="#314331" roughness={0.3} />
            </mesh>
            {/* Cute leaf hairclip */}
            <mesh position={[0.4, 0.2, 0.3]} rotation={[0, 0, -0.6]}>
              <coneGeometry args={[0.2, 0.5, 16]} />
              <meshStandardMaterial color="#D5A688" roughness={0.2} />
            </mesh>
          </group>
        )}

        {type === 'schedule' && (
          <group position={[0, 0.9, 0]}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.68, 16, 16]} />
              <meshStandardMaterial color="#263526" roughness={0.3} />
            </mesh>
            {/* Mini calendar hat / accessory */}
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[0.4, 0.3, 0.3]} />
              <meshStandardMaterial color="#E4B89B" roughness={0.2} />
            </mesh>
          </group>
        )}

        {type === 'relax' && (
          <group position={[0, 0.9, 0]}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.68, 16, 16]} />
              <meshStandardMaterial color="#3B523B" roughness={0.3} />
            </mesh>
            {/* Spa headband */}
            <mesh position={[0, 0.1, 0]} rotation={[0.2, 0, 0]}>
              <torusGeometry args={[0.55, 0.1, 16, 32]} />
              <meshStandardMaterial color="#FFF2DE" roughness={0.2} />
            </mesh>
          </group>
        )}

        {/* Eyes (Chibi style: large cute dots) */}
        <mesh position={[-0.22, 0.5, 0.58]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#111111" />
        </mesh>
        <mesh position={[0.22, 0.5, 0.58]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#111111" />
        </mesh>

        {/* Cute blush cheeks */}
        <mesh position={[-0.32, 0.38, 0.55]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#E8927C" transparent opacity={0.6} />
        </mesh>
        <mesh position={[0.32, 0.38, 0.55]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#E8927C" transparent opacity={0.6} />
        </mesh>

        {/* Body / Outfit */}
        <mesh position={[0, -0.4, 0]}>
          <cylinderGeometry args={[0.4, 0.5, 0.7, 32]} />
          <meshStandardMaterial color={type === 'select' ? '#314331' : type === 'schedule' ? '#5E765E' : '#E4B89B'} roughness={0.5} />
        </mesh>

        {/* Floating accessory props */}
        {type === 'select' && (
          <mesh position={[0.7, 0.2, 0]}>
            <boxGeometry args={[0.35, 0.45, 0.08]} />
            <meshStandardMaterial color="#FFF2DE" roughness={0.2} />
          </mesh>
        )}

        {type === 'schedule' && (
          <mesh position={[0.65, 0, 0.2]} rotation={[0.2, -0.4, 0]}>
            <torusGeometry args={[0.25, 0.06, 16, 32]} />
            <meshStandardMaterial color="#D5A688" roughness={0.2} />
          </mesh>
        )}

        {type === 'relax' && (
          <mesh position={[-0.7, -0.1, 0.2]} rotation={[0, 0.5, 0.3]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial color="#AEC2AE" roughness={0.3} />
          </mesh>
        )}
      </Float>
    </group>
  );
}

export function ChibiCharacter3D({ type }: { type: 'select' | 'schedule' | 'relax' }) {
  return (
    <div className="w-full h-full min-h-[220px] sm:min-h-[260px] relative">
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={1.8} />
        <pointLight position={[-5, -2, -2]} intensity={0.6} color="#D5A688" />
        <ChibiAvatar type={type} />
        <ContactShadows
          position={[0, -1.1, 0]}
          opacity={0.35}
          scale={5}
          blur={1.8}
          far={4}
        />
      </Canvas>
    </div>
  );
}
