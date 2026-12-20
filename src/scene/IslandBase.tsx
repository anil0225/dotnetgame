import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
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
          <octahedronGeometry args={[0.08, 0]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#FDE047' : color}
            emissive={i % 2 === 0 ? '#F59E0B' : color}
            emissiveIntensity={2.1}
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
}

/**
 * Grand Floating Palace Sanctuary Terrace:
 * Veined obsidian-and-gold marble deck, classical golden balustrade pillars topped
 * with warm glowing crystal lanterns, lush miniature cypress/emerald planters,
 * and a tapered crystalline filigree spire underneath!
 */
export const IslandBase: React.FC<IslandBaseProps> = ({
  accentColor,
  ringColor,
  isLocked,
  isSelected,
  isHovered,
  isDrifting,
  isFresh,
  isUnderCrisis = false,
}) => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const spireCrystalRef = useRef<THREE.Mesh>(null);
  const crisisBeaconRef = useRef<THREE.Mesh>(null);

  const tex = useMemo(() => getProceduralTextures(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * (isUnderCrisis ? 2.2 : isDrifting ? 1.1 : 0.28);
    }
    if (spireCrystalRef.current) {
      spireCrystalRef.current.rotation.y = t * 0.7;
    }
    if (crisisBeaconRef.current) {
      const s = 1 + Math.sin(t * 9) * 0.16;
      crisisBeaconRef.current.scale.set(s, s, 1);
    }
  });

  const activeRingColor = isUnderCrisis ? '#F43F5E' : ringColor;
  const rimIntensity = isUnderCrisis
    ? 2.4
    : isSelected
      ? 1.7
      : isHovered
        ? 1.35
        : isLocked
          ? 0.15
          : isDrifting
            ? 1.45
            : 0.9;

  const pillarAngles = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3);

  return (
    <group>
      {/* Main Veined Marble Octagonal Palace Plinth */}
      <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.28, 1.96, 0.34, 12]} />
        <meshPhysicalMaterial
          color={isLocked ? '#1E1B33' : '#EAE4F2'}
          map={tex.deckMetal}
          bumpMap={tex.deckBump}
          bumpScale={0.035}
          metalness={0.35}
          roughness={0.22}
          clearcoat={0.85}
          clearcoatRoughness={0.14}
        />
      </mesh>

      {/* 24k Gold Upper Cornice Molding */}
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.24, 0.048, 12, 48]} />
        <meshStandardMaterial
          map={tex.brushedBrass}
          color={isLocked ? '#475569' : '#FDE08D'}
          metalness={0.92}
          roughness={0.18}
        />
      </mesh>

      {/* Polished Inlaid Compass Mosaic Floor */}
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <cylinderGeometry args={[2.06, 2.06, 0.03, 24]} />
        <meshPhysicalMaterial
          map={tex.deckMetal}
          bumpMap={tex.deckBump}
          bumpScale={0.02}
          color={isLocked ? '#3B3654' : '#DDD6FE'}
          metalness={0.32}
          roughness={0.24}
          clearcoat={0.75}
        />
      </mesh>

      {/* Stepped Carved Stone Underside Foundation */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[1.68, 0.72, 0.42, 12]} />
        <meshPhysicalMaterial
          color="#1E1B3A"
          metalness={0.3}
          roughness={0.38}
          clearcoat={0.4}
        />
      </mesh>

      {/* Hanging Glowing Faceted Levitation Crystal Spire */}
      <mesh ref={spireCrystalRef} position={[0, -1.04, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.48, 0.82, 6]} />
        <meshPhysicalMaterial
          color={activeRingColor}
          emissive={activeRingColor}
          emissiveIntensity={isLocked ? 0.15 : 1.15}
          roughness={0.1}
          metalness={0.2}
          clearcoat={1}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* 6 Classical Ivory-and-Gold Lantern Pillars + Miniature Ornamental Cypress Planters */}
      {pillarAngles.map((ang, i) => {
        const px = Math.cos(ang) * 2.08;
        const pz = Math.sin(ang) * 2.08;
        const tx = Math.cos(ang + 0.52) * 1.92;
        const tz = Math.sin(ang + 0.52) * 1.92;
        return (
          <group key={i}>
            {/* Classical Marble Column + Warm Glowing Crystal Lantern */}
            <group position={[px, 0.18, pz]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.055, 0.072, 0.34, 12]} />
                <meshPhysicalMaterial color="#F1EDE4" roughness={0.28} clearcoat={0.5} />
              </mesh>
              <mesh position={[0, 0.18, 0]}>
                <cylinderGeometry args={[0.085, 0.06, 0.05, 10]} />
                <meshStandardMaterial color="#F5C556" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.27, 0]}>
                <octahedronGeometry args={[0.068, 0]} />
                <meshStandardMaterial
                  color={isLocked ? '#475569' : '#FEF08A'}
                  emissive={isLocked ? '#1E293B' : '#F59E0B'}
                  emissiveIntensity={isLocked ? 0.15 : 1.9}
                />
              </mesh>
            </group>

            {/* Ornamental Miniature Emerald Cypress Tree in Gold Planter (on 3 alternating edges) */}
            {!isLocked && i % 2 === 0 && (
              <group position={[tx, 0.04, tz]}>
                <mesh position={[0, 0.08, 0]} castShadow>
                  <cylinderGeometry args={[0.14, 0.1, 0.15, 10]} />
                  <meshStandardMaterial color="#D49A2A" metalness={0.85} roughness={0.24} />
                </mesh>
                <mesh position={[0, 0.26, 0]} castShadow>
                  <coneGeometry args={[0.15, 0.34, 8]} />
                  <meshStandardMaterial color="#059669" roughness={0.65} />
                </mesh>
                <mesh position={[0, 0.42, 0]} castShadow>
                  <coneGeometry args={[0.11, 0.28, 8]} />
                  <meshStandardMaterial color="#10B981" roughness={0.6} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Outer Celestial Filigree Halo Ring */}
      <mesh ref={outerRingRef} position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.42, isSelected ? 0.055 : 0.038, 12, 48]} />
        <meshStandardMaterial
          color={activeRingColor}
          emissive={activeRingColor}
          emissiveIntensity={rimIntensity}
          metalness={0.55}
          roughness={0.18}
        />
      </mesh>

      {/* Crisis Emergency Beacon Ring */}
      {isUnderCrisis && (
        <mesh ref={crisisBeaconRef} position={[0, 1.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.0, 0.055, 10, 36]} />
          <meshStandardMaterial
            color="#F43F5E"
            emissive="#F43F5E"
            emissiveIntensity={2.4}
          />
        </mesh>
      )}

      {/* Extra Emerald Mastery Halo */}
      {isFresh && !isLocked && !isUnderCrisis && (
        <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.56, 0.025, 8, 48]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={1.35}
          />
        </mesh>
      )}
    </group>
  );
};
