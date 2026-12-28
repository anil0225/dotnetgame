import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Grid,
  Lightformer,
  OrbitControls,
  Sparkles,
  Stars,
} from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { DISTRICTS, DISTRICT_MAP } from '../data/districts';
import { computeDistrictHealth } from '../engine/sm2';
import { DistrictId, PlayerState } from '../types/game';
import { DistrictIsland } from './DistrictIsland';
import { ExplorerAvatar } from './RealisticAvatar';
import { OverworldBridges } from './OverworldBridges';

export type OverworldCameraPreset = 'all' | 1 | 2 | 3 | 4;

interface WorldCanvasProps {
  state: PlayerState;
  effectiveNow: number;
  selectedDistrictId: DistrictId | null;
  overworldPreset: OverworldCameraPreset;
  activeVisualCue: string;
  autoOrbit: boolean;
  calmMode: boolean;
  viewportSplitRatio: number;
  cameraResetKey: number;
  celebrateKey: number;
  actionPulse: number;
  crisisDistrictId: DistrictId | null;
  onSelectDistrict: (id: DistrictId) => void;
}

const PRESET_VIEWS: Record<
  OverworldCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  all: { pos: [0, 21.5, 29.8], target: [0, 2.3, -4.4] },
  1: { pos: [-1.8, 11.4, 22.8], target: [-1.8, 0.6, 8.1] },
  2: { pos: [0.6, 13.4, 19.6], target: [0.6, 1.8, 0.8] },
  3: { pos: [0.4, 16.2, 12.8], target: [0.4, 3.6, -8.6] },
  4: { pos: [0, 17.5, 2.8], target: [0, 6.2, -17.4] },
};

interface CameraRigProps {
  selectedDistrictId: DistrictId | null;
  overworldPreset: OverworldCameraPreset;
  autoOrbit: boolean;
  viewportSplitRatio: number;
  cameraResetKey: number;
}

const CameraRig: React.FC<CameraRigProps> = ({
  selectedDistrictId,
  overworldPreset,
  autoOrbit,
  viewportSplitRatio,
  cameraResetKey,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const goalPos = useRef(new THREE.Vector3(...PRESET_VIEWS.all.pos));
  const goalTarget = useRef(new THREE.Vector3(...PRESET_VIEWS.all.target));

  useEffect(() => {
    if (!selectedDistrictId) {
      const view = PRESET_VIEWS[overworldPreset] || PRESET_VIEWS.all;
      goalPos.current.set(...view.pos);
      goalTarget.current.set(...view.target);
      isTransitioning.current = true;
      return;
    }

    const district = DISTRICT_MAP[selectedDistrictId];
    if (!district) return;

    const [x, y, z] = district.position;
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const xOffset = isDesktop && viewportSplitRatio > 0 ? viewportSplitRatio * 3.9 : 0;

    goalTarget.current.set(x + xOffset, y + 0.9, z);
    goalPos.current.set(x + xOffset + 2.1, y + 3.1, z + 6.0);
    isTransitioning.current = true;
  }, [selectedDistrictId, overworldPreset, viewportSplitRatio, cameraResetKey]);

  useFrame(() => {
    if (!isTransitioning.current || !controlsRef.current) return;
    camera.position.lerp(goalPos.current, 0.085);
    controlsRef.current.target.lerp(goalTarget.current, 0.085);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.06 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.06
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      autoRotate={autoOrbit}
      autoRotateSpeed={0.5}
      minDistance={3.2}
      maxDistance={54}
      maxPolarAngle={Math.PI / 2 - 0.06}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
};

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  state,
  effectiveNow,
  selectedDistrictId,
  overworldPreset,
  activeVisualCue,
  autoOrbit,
  calmMode,
  viewportSplitRatio,
  cameraResetKey,
  celebrateKey,
  actionPulse,
  crisisDistrictId,
  onSelectDistrict,
}) => {
  const lowFx = state.settings.lowGraphics;

  const healthByDistrict = useMemo(() => {
    return DISTRICTS.reduce(
      (acc, d) => {
        acc[d.id] = computeDistrictHealth(
          d.id,
          d.recallCards.map((c) => c.id),
          state,
          effectiveNow
        );
        return acc;
      },
      {} as Record<DistrictId, ReturnType<typeof computeDistrictHealth>>
    );
  }, [state, effectiveNow]);

  // Sculpted Explorer Architect lands cleanly on the front-left of the active island deck
  const explorerTarget = useMemo<[number, number, number]>(() => {
    const focusId = crisisDistrictId || selectedDistrictId || 'type-foundry';
    const [x, y, z] = DISTRICT_MAP[focusId].position;
    return [x - 1.38, y + 0.06, z + 1.12];
  }, [selectedDistrictId, crisisDistrictId]);

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows={!lowFx}
        dpr={lowFx ? [1, 1] : [1, 1.75]}
        camera={{ position: [0, 21.5, 29.8], fov: 44, near: 0.2, far: 180 }}
        gl={{
          antialias: !lowFx,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        {/* Luminous Twilight Observatory Sky & Atmospheric Horizon Fog */}
        <color attach="background" args={['#110E2A']} />
        <fog attach="fog" args={['#110E2A', 42, 100]} />

        {/* Studio IBL Reflections — Warm Sunlit Gold + Soft Violet + Crisp Sky Fill (100% Static!) */}
        {!lowFx && (
          <Environment resolution={256}>
            <Lightformer
              form="ring"
              intensity={2.8}
              color="#FFF4D6"
              scale={16}
              position={[0, 14, 6]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.5}
              color="#FFFBF0"
              scale={[14, 6, 1]}
              position={[14, 12, 14]}
              rotation={[0, -Math.PI / 4, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color="#C4B5FD"
              scale={[14, 6, 1]}
              position={[-14, 8, -8]}
              rotation={[0, Math.PI / 3, 0]}
            />
            <Lightformer
              form="circle"
              intensity={1.5}
              color="#38BDF8"
              scale={10}
              position={[0, -8, 6]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </Environment>
        )}

        {/* Balanced Twilight Observatory 3-Point + Hemisphere Lighting */}
        <hemisphereLight args={['#FFF7ED', '#312E81', 0.9]} />
        <directionalLight
          position={[14, 24, 18]}
          intensity={2.05}
          color="#FFF5DE"
          castShadow={!lowFx}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-16, 10, -12]} intensity={0.75} color="#A78BFA" />
        <pointLight position={[14, 10, 12]} intensity={1.1} color="#FDE68A" distance={55} />

        {!lowFx && (
          <>
            <Stars
              radius={64}
              depth={36}
              count={1800}
              factor={3.2}
              saturation={0.35}
              fade
              speed={calmMode ? 0 : 0.3}
            />
            {!calmMode && (
              <Sparkles
                count={viewportSplitRatio > 0 ? 50 : 100}
                scale={[34, 13, 28]}
                size={2.2}
                speed={0.25}
                opacity={viewportSplitRatio > 0 ? 0.25 : 0.48}
                color="#FDE68A"
              />
            )}
          </>
        )}

        {/* Subtle Celestial Golden-Violet Astrolabe Floor Grid */}
        <Grid
          position={[0, -2.4, 0]}
          args={[76, 76]}
          cellSize={2.5}
          cellThickness={0.4}
          cellColor="#312761"
          sectionSize={10}
          sectionThickness={0.85}
          sectionColor="#A67C32"
          fadeDistance={58}
          fadeStrength={1.8}
          infiniteGrid
        />

        {/* Energy Bridges Between Prerequisite Districts */}
        <OverworldBridges state={state} paused={calmMode} />

        {/* Real CC0 Sculpted & Rigged Explorer Architect */}
        <ExplorerAvatar
          targetPosition={explorerTarget}
          celebrateKey={celebrateKey}
          paused={calmMode}
        />

        {/* 12 Floating Hybrid Monument & GLB .NET Runtime Districts */}
        {DISTRICTS.map((district) => {
          const focusId = crisisDistrictId || selectedDistrictId;
          const isSelected = focusId === district.id;
          const prog = state.districts[district.id];
          return (
            <DistrictIsland
              key={district.id}
              district={district}
              health={healthByDistrict[district.id]}
              isSelected={isSelected}
              anyDistrictSelected={focusId !== null}
              visualCue={isSelected ? activeVisualCue : 'idle'}
              completedMissions={prog?.completedMissionIds.length || 0}
              totalMissions={district.missions.length}
              celebrateKey={celebrateKey}
              actionPulse={actionPulse}
              isUnderCrisis={crisisDistrictId === district.id}
              paused={calmMode}
              onSelect={() => onSelectDistrict(district.id)}
            />
          );
        })}

        {/* Selective HDR Bloom — Only Emissive Crystals, Halos & Energy Beams Glow Softly */}
        {!lowFx && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              luminanceThreshold={1.08}
              intensity={0.55}
              radius={0.62}
            />
          </EffectComposer>
        )}

        <CameraRig
          selectedDistrictId={crisisDistrictId || selectedDistrictId}
          overworldPreset={overworldPreset}
          autoOrbit={autoOrbit}
          viewportSplitRatio={viewportSplitRatio}
          cameraResetKey={cameraResetKey}
        />
      </Canvas>
    </div>
  );
};
