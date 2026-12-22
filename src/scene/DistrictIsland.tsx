import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { DistrictDefinition } from '../types/game';
import { DistrictHealth } from '../engine/sm2';
import { DistrictSimulator } from './DistrictSimulators';
import { CelebrationBurst, IslandBase } from './IslandBase';

interface DistrictIslandProps {
  district: DistrictDefinition;
  health: DistrictHealth;
  isSelected: boolean;
  anyDistrictSelected: boolean;
  visualCue: string;
  completedMissions: number;
  totalMissions: number;
  celebrateKey: number;
  actionPulse: number;
  isUnderCrisis: boolean;
  paused?: boolean;
  onSelect: () => void;
}

export const DistrictIsland: React.FC<DistrictIslandProps> = ({
  district,
  health,
  isSelected,
  anyDistrictSelected,
  visualCue,
  completedMissions,
  totalMissions,
  celebrateKey,
  actionPulse,
  isUnderCrisis,
  paused = false,
  onSelect,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const isLocked = health.status === 'locked';
  const isFresh = health.status === 'fresh';
  const isDrifting = health.status === 'drifting' || health.status === 'fading';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      const hoverBoost = hovered && !isSelected ? 0.25 : 0;
      // Calmer gentle float when zoomed into a district so the stage feels steady
      const bobAmp = anyDistrictSelected ? 0.03 : 0.08;
      const bob = Math.sin(t * 1.1 + district.order * 0.9) * bobAmp;
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        district.position[1] + bob + hoverBoost,
        0.08
      );
    }
  });

  const ringColor = isLocked
    ? '#334155'
    : health.status === 'fading'
      ? '#F43F5E'
      : health.status === 'drifting'
        ? '#F59E0B'
        : isFresh
          ? '#10B981'
          : district.accentColor;

  return (
    <group
      ref={groupRef}
      position={[district.position[0], district.position[1], district.position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Upgraded Multi-Tier Brushed-Titanium Sci-Fi Observatory Platform */}
      <IslandBase
        accentColor={district.accentColor}
        ringColor={ringColor}
        isLocked={isLocked && !isUnderCrisis}
        isSelected={isSelected}
        isHovered={hovered}
        isDrifting={isDrifting}
        isFresh={isFresh}
        isUnderCrisis={isUnderCrisis}
        paused={paused}
      />

      {/* Bespoke Multi-Part Realistic 3D Runtime Figure */}
      <DistrictSimulator
        districtId={district.id}
        visualCue={visualCue}
        accentColor={district.accentColor}
        isSelected={isSelected}
        isLocked={isLocked && !isUnderCrisis}
        actionPulse={isSelected ? actionPulse : 0}
        paused={paused}
      />

      {/* Celebratory 3D Spark Burst when earning XP on this island */}
      {isSelected && (
        <CelebrationBurst triggerKey={celebrateKey} color={district.accentColor} />
      )}

      {/* Crisp Floating 3D Label (visible in Overworld; hidden when zoomed in so 3D diorama stays unobstructed) */}
      {!anyDistrictSelected && (
        <Html
          position={[0, 2.45, 0]}
          center
          distanceFactor={20}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`px-2.5 py-1 rounded-lg border text-center whitespace-nowrap transition-all select-none ${
              hovered
                ? 'bg-slate-950/95 border-cyan-400/80 shadow-lg shadow-cyan-500/20 scale-105'
                : 'bg-slate-950/80 border-slate-700/70'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: ringColor }}
              />
              <span className="text-[11px] font-bold tracking-wide text-slate-100">
                {district.order}. {district.name}
              </span>
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5 flex items-center justify-center gap-1.5">
              {isLocked ? (
                <span className="text-slate-500">Locked</span>
              ) : isDrifting ? (
                <span className="text-amber-400 font-semibold">
                  Drift! {health.dueCount} Recall Due
                </span>
              ) : isFresh ? (
                <span className="text-emerald-400 font-semibold">
                  Mastered · Fresh
                </span>
              ) : (
                <span>
                  {completedMissions}/{totalMissions} Missions
                </span>
              )}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
