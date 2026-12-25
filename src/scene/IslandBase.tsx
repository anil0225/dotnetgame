import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { getProceduralTextures } from './textures';

interface CelebrationBurstProps {
  triggerKey: number;
  color: string;
}

export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({ triggerKey, color }) => {
  const groupRef = useRef<THREE.Group>(null);
  const startTimeRef = useRef<number>(-99);
  const lastTriggerRef = useRef<number>(triggerKey);

  const seeds = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.2;
        const radius = 0.4 + (i % 4) * 0.34;
        const speed = 1.2 + (i % 5) * 0.28;
        return { angle, radius, speed };
      }),
    []
  );

  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (triggerKey !== lastTriggerRef.current) {
      lastTriggerRef.current = triggerKey;
      startTimeRef.current = now;
    }
    if (!groupRef.current) return;
    const elapsed = now - startTimeRef.current;
    const active = elapsed >= 0 && elapsed < 1.9;
    groupRef.current.visible = active;
    if (!active) return;

    const p = elapsed / 1.9;
    groupRef.current.children.forEach((child, i) => {
      const s = seeds[i];
      const r = s.radius + p * 1.55;
      child.position.set(
        Math.cos(s.angle + p * 2.5) * r,
        0.5 + p * 2.6 * s.speed - p * p * 1.15,
        Math.sin(s.angle + p * 2.5) * r
      );
      child.rotation.y = p * 6;
      const scale = Math.max(0.01, (1 - p) * 1.25);
      child.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#FEF08A' : color}
            emissive={i % 2 === 0 ? '#F59E0B' : color}
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};

interface IslandBaseProps {
  accentColor: string;
  ringColor: string;
  isLocked: boolean;
  isSelected: boolean;
  isHovered: boolean;
  isDrifting: boolean;
  isFresh: boolean;
  isUnderCrisis?: boolean;
  paused?: boolean;
}

/**
 * Clean Monument-Valley-inspired Luminous Alabaster & Brushed Gold Sanctuary Plinth:
 * - Zero cluttered perimeter matchstick pillars or cone trees so each district's hero landmark shines
 * - Warm sunlit veined alabaster marble top + chamfered champagne-gold cornice + sculpted dark-slate floating stone underside
 * - Baked single-frame ContactShadows so landmarks sit naturally grounded on the deck
 * - Selective-Bloom luminous levitation spire & celestial rim halo
 */
export const IslandBase: React.FC<IslandBaseProps> = ({
  ringColor,
  isLocked,
  isSelected,
  isHovered,
  isDrifting,
  isFresh,
  isUnderCrisis = false,
  paused = false,
}) => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const spireCrystalRef = useRef<THREE.Mesh>(null);
  const crisisBeaconRef = useRef<THREE.Mesh>(null);

  const tex = useMemo(() => getProceduralTextures(), []);

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * (isUnderCrisis ? 0.55 : isDrifting ? 0.72 : 0.18);
    }
    if (spireCrystalRef.current) {
      spireCrystalRef.current.rotation.y = t * 0.5;
    }
    if (crisisBeaconRef.current) {
      const s = 1 + Math.sin(t * 2.8) * 0.05;
      crisisBeaconRef.current.scale.set(s, s, 1);
    }
  });

  const activeRingColor = isUnderCrisis ? '#F43F5E' : ringColor;
  const rimIntensity = isUnderCrisis
    ? 2.1
    : isSelected
      ? 1.9
      : isHovered
        ? 1.65
        : isLocked
          ? 0.2
          : isDrifting
            ? 1.7
            : 1.35;

  return (
    <group>
      {/* Upper Sunlit Alabaster Sanctuary Deck (Warm High-Contrast Marble) */}
      <mesh position={[0, -0.02, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.12, 2.18, 0.14, 12]} />
        <meshPhysicalMaterial
          map={tex.deckMetal}
          bumpMap={tex.deckBump}
          bumpScale={0.015}
          color={isLocked ? '#4B4869' : '#FFFDF8'}
          metalness={0.08}
          roughness={0.34}
          clearcoat={0.45}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* Beveled 24k Champagne-Gold Rim Cornice */}
      <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.14, 0.042, 12, 48]} />
        <meshStandardMaterial
          map={tex.brushedBrass}
          color={isLocked ? '#64748B' : '#FDE68A'}
          metalness={0.88}
          roughness={0.22}
        />
      </mesh>

      {/* Soft Baked Contact Shadow on Marble Floor — Grounds Every Monument & GLB Model */}
      <ContactShadows
        position={[0, 0.054, 0]}
        opacity={isLocked ? 0.22 : 0.44}
        scale={4.3}
        blur={2.1}
        far={2.4}
        resolution={256}
        frames={1}
        color="#1E1B4B"
      />

      {/* Stepped Carved Twilight-Sandstone Mid-Plinth */}
      <mesh position={[0, -0.22, 0]} castShadow>
        <cylinderGeometry args={[2.16, 1.82, 0.28, 12]} />
        <meshPhysicalMaterial
          color={isLocked ? '#1E1B33' : '#312A56'}
          metalness={0.24}
          roughness={0.48}
          clearcoat={0.25}
        />
      </mesh>

      {/* Gold Waist Accent Band */}
      <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.82, 0.024, 8, 36]} />
        <meshStandardMaterial
          color={isLocked ? '#475569' : '#E5B84B'}
          metalness={0.85}
          roughness={0.24}
        />
      </mesh>

      {/* Faceted Floating Stone Under-Cliff */}
      <mesh position={[0, -0.62, 0]}>
        <cylinderGeometry args={[1.76, 0.56, 0.56, 8]} />
        <meshStandardMaterial
          color="#1D1938"
          metalness={0.18}
          roughness={0.72}
          flatShading
        />
      </mesh>

      {/* Hanging Luminous Faceted Levitation Crystal (Selective Bloom Target!) */}
      <mesh ref={spireCrystalRef} position={[0, -1.14, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.42, 0.78, 6]} />
        <meshStandardMaterial
          color={activeRingColor}
          emissive={activeRingColor}
          emissiveIntensity={isLocked ? 0.15 : 1.7}
          roughness={0.15}
          metalness={0.2}
          toneMapped={!isLocked}
        />
      </mesh>

      {/* Outer Luminous Celestial Orbit Ring (Selective Bloom Target!) */}
      <mesh ref={outerRingRef} position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.38, isSelected ? 0.044 : 0.03, 12, 64]} />
        <meshStandardMaterial
          color={activeRingColor}
          emissive={activeRingColor}
          emissiveIntensity={rimIntensity}
          metalness={0.4}
          roughness={0.2}
          toneMapped={isLocked}
        />
      </mesh>

      {/* 4 Subtle Cardinal Gold Waymarkers (Clean Silhouette — Zero Clutter) */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * 2.14, 0.07, Math.sin(ang) * 2.14]}
          rotation={[0, -ang, 0]}
        >
          <octahedronGeometry args={[0.055, 0]} />
          <meshStandardMaterial
            color={isLocked ? '#475569' : '#FEF08A'}
            emissive={isLocked ? '#1E293B' : '#F59E0B'}
            emissiveIntensity={isLocked ? 0.1 : 1.6}
            toneMapped={isLocked}
          />
        </mesh>
      ))}

      {/* Crisis Emergency Beacon Ring */}
      {isUnderCrisis && (
        <mesh ref={crisisBeaconRef} position={[0, 1.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.05, 0.044, 10, 48]} />
          <meshStandardMaterial
            color="#F43F5E"
            emissive="#F43F5E"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Extra Emerald Mastery Halo */}
      {isFresh && !isLocked && !isUnderCrisis && (
        <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.52, 0.024, 8, 64]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
};
