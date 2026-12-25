import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { DISTRICTS, DISTRICT_MAP } from '../data/districts';
import { PlayerState } from '../types/game';

interface OverworldBridgesProps {
  state: PlayerState;
  paused?: boolean;
}

interface BridgeData {
  key: string;
  curve: THREE.QuadraticBezierCurve3;
  points: [number, number, number][];
  unlocked: boolean;
  color: string;
}

export const OverworldBridges: React.FC<OverworldBridgesProps> = ({
  state,
  paused = false,
}) => {
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const bridges = useMemo<BridgeData[]>(() => {
    const result: BridgeData[] = [];
    for (const d of DISTRICTS) {
      for (const preId of d.prerequisites) {
        const pre = DISTRICT_MAP[preId];
        if (!pre) continue;
        const start = new THREE.Vector3(...pre.position);
        const end = new THREE.Vector3(...d.position);
        const mid = start.clone().lerp(end, 0.5);
        mid.y += 1.05;
        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const pts = curve.getPoints(24).map((p) => [p.x, p.y, p.z] as [number, number, number]);
        const unlocked =
          state.settings.freeRoam ||
          (state.districts[d.id]?.unlocked && state.districts[pre.id]?.unlocked);

        result.push({
          key: `${pre.id}->${d.id}`,
          curve,
          points: pts,
          unlocked,
          color: unlocked ? d.accentColor : '#334155',
        });
      }
    }
    return result;
  }, [state.districts, state.settings.freeRoam]);

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    bridges.forEach((b, idx) => {
      const mesh = pulseRefs.current[idx];
      if (!mesh || !b.unlocked) return;
      const u = (t * 0.28 + idx * 0.17) % 1;
      const p = b.curve.getPoint(u);
      mesh.position.copy(p);
    });
  });

  return (
    <group>
      {bridges.map((b, idx) => (
        <React.Fragment key={b.key}>
          <Line
            points={b.points}
            color={b.color}
            lineWidth={b.unlocked ? 2 : 1}
            transparent
            opacity={b.unlocked ? 0.55 : 0.22}
          />
          {b.unlocked && (
            <mesh
              ref={(el) => {
                pulseRefs.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.1, 12, 12]} />
              <meshStandardMaterial
                color={b.color}
                emissive={b.color}
                emissiveIntensity={2.0}
                toneMapped={false}
              />
            </mesh>
          )}
        </React.Fragment>
      ))}
    </group>
  );
};
