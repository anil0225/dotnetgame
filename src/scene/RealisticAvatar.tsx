import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GlbAsset } from './GlbAsset';

interface ExplorerAvatarProps {
  targetPosition: [number, number, number];
  celebrateKey: number;
  paused?: boolean;
}

/**
 * Real CC0 Sculpted & Rigged 3D Explorer Architect (`architect.glb` from Kenney CC0)
 * riding a glowing celestial gold-and-sapphire astrolabe hover-disc across the 12 islands.
 * Uses native skeletal clips: 'idle', 'jump' while gliding, and 'emote-yes' on mission wins!
 */
export const ExplorerAvatar: React.FC<ExplorerAvatarProps> = ({
  targetPosition,
  celebrateKey,
  paused = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const discRingRef = useRef<THREE.Mesh>(null);
  const goalVec = useRef(new THREE.Vector3(...targetPosition));
  const celebrateUntil = useRef<number>(0);
  const lastCelebrate = useRef<number>(celebrateKey);
  const poseRef = useRef<'idle' | 'flying' | 'celebrate'>('idle');
  const [pose, setPose] = useState<'idle' | 'flying' | 'celebrate'>('idle');

  goalVec.current.set(targetPosition[0], targetPosition[1], targetPosition[2]);

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (celebrateKey !== lastCelebrate.current) {
      lastCelebrate.current = celebrateKey;
      celebrateUntil.current = t + 2.0;
    }

    if (discRingRef.current) {
      discRingRef.current.rotation.z = t * 1.4;
    }

    if (!rootRef.current) return;
    const cur = rootRef.current.position;
    const dist = cur.distanceTo(goalVec.current);

    cur.lerp(goalVec.current, 0.065);
    if (dist > 0.35) {
      rootRef.current.position.y += Math.min(0.2, dist * 0.016);
      const dx = goalVec.current.x - cur.x;
      const dz = goalVec.current.z - cur.z;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        Math.atan2(dx, dz),
        0.1
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0.14, 0.1);
      if (poseRef.current !== 'flying') {
        poseRef.current = 'flying';
        setPose('flying');
      }
    } else {
      const celebrating = t < celebrateUntil.current;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0, 0.1);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        celebrating ? rootRef.current.rotation.y + 0.08 : 0.48,
        0.08
      );
      const nextPose = celebrating ? 'celebrate' : 'idle';
      if (poseRef.current !== nextPose) {
        poseRef.current = nextPose;
        setPose(nextPose);
      }
    }
  });

  const clipName =
    pose === 'celebrate' ? 'emote-yes' : pose === 'flying' ? 'jump' : 'idle';

  return (
    <group ref={rootRef} position={targetPosition}>
      {/* Sleek Celestial Gold & Cyan Astrolabe Hover-Disc */}
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <cylinderGeometry args={[0.32, 0.28, 0.05, 24]} />
        <meshPhysicalMaterial
          color="#F5EEDC"
          metalness={0.3}
          roughness={0.25}
          clearcoat={0.7}
        />
      </mesh>
      <mesh ref={discRingRef} position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.35, 0.024, 10, 32]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#38BDF8"
          emissiveIntensity={pose === 'flying' ? 2.3 : 1.5}
          toneMapped={false}
        />
      </mesh>

      {/* Artist-Sculpted & Rigged CC0 Stylized Character */}
      <GlbAsset
        model="architect"
        targetHeight={0.86}
        position={[0, 0.05, 0]}
        rotation={[0, Math.PI, 0]}
        animationName={clipName}
        paused={paused}
        envMapIntensity={1.3}
      />
    </group>
  );
};
