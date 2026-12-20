import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DotBotCompanionProps {
  targetPosition: [number, number, number];
  celebrateKey: number;
}

/**
 * Animated 3D Companion Robot ("DotBot") — a charming futuristic CLR guide drone
 * with glossy ceramic-titanium head, expressive glowing visor eyes, twin floating
 * articulated hands, antenna beacon, and hover jet ring. Flies gracefully from
 * district to district and spins joyfully on mission clears!
 */
export const DotBotCompanion: React.FC<DotBotCompanionProps> = ({
  targetPosition,
  celebrateKey,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const jetRingRef = useRef<THREE.Mesh>(null);
  const leftHandRef = useRef<THREE.Mesh>(null);
  const rightHandRef = useRef<THREE.Mesh>(null);

  const goalVec = useRef(new THREE.Vector3(...targetPosition));
  const celebrateUntil = useRef<number>(0);
  const lastCelebrateKey = useRef<number>(celebrateKey);

  goalVec.current.set(targetPosition[0], targetPosition[1], targetPosition[2]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (celebrateKey !== lastCelebrateKey.current) {
      lastCelebrateKey.current = celebrateKey;
      celebrateUntil.current = t + 1.6;
    }

    if (!rootRef.current) return;

    const cur = rootRef.current.position;
    const dist = cur.distanceTo(goalVec.current);

    // Smooth flight with subtle upward arc during long jumps
    cur.lerp(goalVec.current, 0.055);
    const arcLift = Math.min(2.2, dist * 0.22);
    const bob = Math.sin(t * 3.1) * 0.14;
    rootRef.current.position.y += (arcLift * 0.06) + bob * 0.03;

    // Tilt forward slightly while flying
    const dx = goalVec.current.x - cur.x;
    const dz = goalVec.current.z - cur.z;
    if (dist > 0.25) {
      const targetAngle = Math.atan2(dx, dz);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetAngle,
        0.1
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        0.22,
        0.1
      );
    } else {
      const celebrating = t < celebrateUntil.current;
      if (celebrating) {
        rootRef.current.rotation.y += 0.18;
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          Math.sin(t * 0.8) * 0.4,
          0.05
        );
      }
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        0,
        0.08
      );
    }

    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.9) * 0.08;
    }
    if (jetRingRef.current) {
      jetRingRef.current.rotation.z = t * 3.2;
      const s = 0.92 + Math.sin(t * 8) * 0.08;
      jetRingRef.current.scale.set(s, s, 1);
    }
    if (leftHandRef.current && rightHandRef.current) {
      const wave = t < celebrateUntil.current ? Math.sin(t * 18) * 0.25 + 0.25 : Math.sin(t * 2.5) * 0.06;
      leftHandRef.current.position.y = -0.05 + wave;
      rightHandRef.current.position.y = -0.05 - wave * 0.6;
    }
  });

  return (
    <group ref={rootRef} position={targetPosition} scale={0.78}>
      {/* Torso Capsule */}
      <mesh position={[0, -0.08, 0]} castShadow>
        <capsuleGeometry args={[0.24, 0.26, 10, 20]} />
        <meshPhysicalMaterial
          color="#E2E8F0"
          metalness={0.35}
          roughness={0.18}
          clearcoat={0.8}
        />
      </mesh>

      {/* Purple .NET Chest Core */}
      <mesh position={[0, -0.04, 0.22]}>
        <cylinderGeometry args={[0.09, 0.09, 0.04, 16]} />
        <meshStandardMaterial
          color="#7C4DFF"
          emissive="#7C4DFF"
          emissiveIntensity={1.6}
        />
      </mesh>

      {/* Articulated Floating Hands */}
      <mesh ref={leftHandRef} position={[-0.36, -0.05, 0.06]} castShadow>
        <sphereGeometry args={[0.085, 14, 14]} />
        <meshPhysicalMaterial color="#94A3B8" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh ref={rightHandRef} position={[0.36, -0.05, 0.06]} castShadow>
        <sphereGeometry args={[0.085, 14, 14]} />
        <meshPhysicalMaterial color="#94A3B8" metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Head Assembly */}
      <group ref={headRef} position={[0, 0.34, 0]}>
        {/* Glossy Ceramic Helmet */}
        <mesh castShadow>
          <sphereGeometry args={[0.28, 22, 22]} />
          <meshPhysicalMaterial
            color="#F8FAFC"
            metalness={0.25}
            roughness={0.14}
            clearcoat={0.9}
          />
        </mesh>

        {/* Dark Glass Visor */}
        <mesh position={[0, 0.01, 0.14]} scale={[1.05, 0.68, 0.72]}>
          <sphereGeometry args={[0.22, 20, 16]} />
          <meshPhysicalMaterial
            color="#020617"
            metalness={0.9}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>

        {/* Expressive Glowing Cyan Eyes */}
        <mesh position={[-0.085, 0.02, 0.29]}>
          <capsuleGeometry args={[0.032, 0.03, 6, 12]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[0.085, 0.02, 0.29]}>
          <capsuleGeometry args={[0.032, 0.03, 6, 12]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.2} />
        </mesh>

        {/* Ear Sensor Pods */}
        <mesh position={[-0.29, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, 0.06, 14]} />
          <meshStandardMaterial color="#512BD4" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0.29, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, 0.06, 14]} />
          <meshStandardMaterial color="#512BD4" metalness={0.6} roughness={0.25} />
        </mesh>

        {/* Antenna + Beacon */}
        <mesh position={[0, 0.34, -0.02]}>
          <cylinderGeometry args={[0.014, 0.018, 0.18, 8]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.45, -0.02]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.0} />
        </mesh>
      </group>

      {/* Hover Thruster Ring & Plasma Cone */}
      <mesh ref={jetRingRef} position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.03, 10, 24]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.8} />
      </mesh>
      <mesh position={[0, -0.58, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.14, 0.28, 12]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#38BDF8"
          emissiveIntensity={1.4}
          transparent
          opacity={0.45}
        />
      </mesh>
    </group>
  );
};
