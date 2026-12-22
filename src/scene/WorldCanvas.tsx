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
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { DISTRICTS, DISTRICT_MAP } from '../data/districts';
import { computeDistrictHealth } from '../engine/sm2';
import { DistrictId, PlayerState } from '../types/game';
import { DistrictIsland } from './DistrictIsland';
import { ExplorerAvatar } from './RealisticAvatar';
import { OverworldBridges } from './OverworldBridges';

export type OverworldCameraPreset = 'all' | 1 | 2 | 3;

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
  all: { pos: [0, 16.5, 25.5], target: [0, 1.3, 0.2] },
  1: { pos: [-3.5, 9.2, 18.8], target: [-3.4, 0.5, 8.1] },
  2: { pos: [0.6, 10.6, 13.8], target: [0.8, 1.8, 0.8] },
  3: { pos: [0.4, 13.4, 5.2], target: [0.4, 3.8, -8.6] },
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
    // Dynamically center the island inside the visible left pane when split (50/50 or 45/55), or dead-center when full-screen / Peek 3D
    const xOffset = isDesktop && viewportSplitRatio > 0 ? viewportSplitRatio * 3.9 : 0;

    goalTarget.current.set(x + xOffset, y + 0.88, z);
    goalPos.current.set(x + xOffset + 2.0, y + 3.15, z + 6.1);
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
      autoRotateSpeed={0.55}
      minDistance={3.2}
      maxDistance={42}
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

  // Realistic 3D Cyber-Architect Explorer lands cleanly on the front-left of the active island deck
  const explorerTarget = useMemo<[number, number, number]>(() => {
    const focusId = crisisDistrictId || selectedDistrictId || 'type-foundry';
    const [x, y, z] = DISTRICT_MAP[focusId].position;
    return [x - 1.38, y + 0.08, z + 1.02];
  }, [selectedDistrictId, crisisDistrictId]);

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows={!lowFx}
        dpr={lowFx ? [1, 1] : [1, 1.75]}
        camera={{ position: [0, 16.5, 25.5], fov: 45, near: 0.2, far: 160 }}
        gl={{
          antialias: !lowFx,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <color attach="background" args={['#0B091D']} />
        <fog attach="fog" args={['#0B091D', 30, 78]} />

        {/* Warm Royal Observatory Studio Environment Reflections (100% offline/GitHub Pages!) */}
        {!lowFx && (
          <Environment resolution={128}>
            <Lightformer
              form="ring"
              intensity={2.4}
              color="#FDE68A"
              scale={14}
              position={[0, 12, 4]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#C084FC"
              scale={[14, 5, 1]}
              position={[-14, 6, -6]}
              rotation={[0, Math.PI / 3, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#FFF7ED"
              scale={[12, 5, 1]}
              position={[12, 10, 12]}
              rotation={[0, -Math.PI / 4, 0]}
            />
            <Lightformer
              form="circle"
              intensity={1.6}
              color="#38BDF8"
              scale={8}
              position={[0, -6, 6]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </Environment>
        )}

        {/* Warm Golden Twilight Key + Royal Violet/Cyan Rim Lighting */}
        <ambientLight intensity={0.55} color="#EDE9FE" />
        <directionalLight
          position={[14, 24, 16]}
          intensity={1.7}
          color="#FFF3D6"
          castShadow={!lowFx}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-16, 11, -8]} intensity={1.45} color="#A855F7" distance={50} />
        <pointLight position={[16, 9, 10]} intensity={1.25} color="#FDE08D" distance={50} />

        {!lowFx && (
          <>
            <Stars
              radius={62}
              depth={35}
              count={2000}
              factor={3.4}
              saturation={0.35}
              fade
              speed={calmMode ? 0 : 0.35}
            />
            {!calmMode && (
              <Sparkles
                count={viewportSplitRatio > 0 ? 60 : 120}
                scale={[34, 13, 28]}
                size={2.4}
                speed={0.28}
                opacity={viewportSplitRatio > 0 ? 0.3 : 0.55}
                color="#FDE68A"
              />
            )}
          </>
        )}

        {/* Subtle Celestial Golden-Violet Astrolabe Floor Grid */}
        <Grid
          position={[0, -2.35, 0]}
          args={[74, 74]}
          cellSize={2.5}
          cellThickness={0.45}
          cellColor="#2E2356"
          sectionSize={10}
          sectionThickness={0.9}
          sectionColor="#926C2C"
          fadeDistance={56}
          fadeStrength={1.8}
          infiniteGrid
        />

        {/* Energy Bridges Between Prerequisite Districts */}
        <OverworldBridges state={state} paused={calmMode} />

        {/* Flying Articulated 3D Cyber-Architect Explorer Avatar */}
        <ExplorerAvatar
          targetPosition={explorerTarget}
          celebrateKey={celebrateKey}
          paused={calmMode}
        />

        {/* 12 Floating Detailed .NET Runtime Districts */}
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
