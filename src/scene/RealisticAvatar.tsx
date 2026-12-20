import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface HumanoidFigureProps {
  suitColor?: string; // Coat / velvet robe color
  accentColor?: string; // Gold / trim / cape color
  visorColor?: string; // Magic crystal / grimoire glow color
  hairColor?: string;
  skinColor?: string;
  scale?: number;
  pose?: 'idle' | 'working' | 'flying' | 'celebrate';
  holdTablet?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

/**
 * Fancy Stylized Human .NET Grand Architect / Artisan Scholar Figure:
 * Warm human face with expressive eyes, sculpted hair, royal velvet tailored coat
 * with flared LatheGeometry robe hem, golden shoulder epaulettes, flowing cape,
 * leather boots, glowing floating Blueprint Grimoire, and golden stardust levitation halo!
 */
export const HumanoidEngineer: React.FC<HumanoidFigureProps> = ({
  suitColor = '#312E81',
  accentColor = '#F5C556',
  visorColor = '#38BDF8',
  hairColor = '#3B2314',
  skinColor = '#F3C6A5',
  scale = 1,
  pose = 'idle',
  holdTablet = false,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const capeRef = useRef<THREE.Mesh>(null);
  const auraRingRef = useRef<THREE.Mesh>(null);
  const bookRef = useRef<THREE.Group>(null);

  // Smooth flared royal coat / tunic silhouette via LatheGeometry
  const coatGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.2, 0.14),
      new THREE.Vector2(0.15, 0.34),
      new THREE.Vector2(0.18, 0.56),
      new THREE.Vector2(0.11, 0.64),
    ];
    return new THREE.LatheGeometry(pts, 20);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (bodyRef.current) {
      bodyRef.current.position.y =
        pose === 'flying'
          ? 0.08 + Math.sin(t * 3.5) * 0.06
          : Math.sin(t * 2.0) * 0.015;
    }

    if (headRef.current) {
      headRef.current.rotation.y =
        pose === 'working'
          ? Math.sin(t * 1.4) * 0.18
          : Math.sin(t * 0.85) * 0.24;
      headRef.current.rotation.x = pose === 'working' ? 0.12 : Math.sin(t * 1.5) * 0.04;
    }

    if (capeRef.current) {
      capeRef.current.rotation.x =
        pose === 'flying'
          ? 0.55 + Math.sin(t * 7) * 0.1
          : 0.14 + Math.sin(t * 2.2) * 0.04;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (pose === 'celebrate') {
        leftArmRef.current.rotation.x = -2.4 + Math.sin(t * 11) * 0.22;
        rightArmRef.current.rotation.x = -2.4 - Math.sin(t * 11) * 0.22;
        leftArmRef.current.rotation.z = 0.32;
        rightArmRef.current.rotation.z = -0.32;
      } else if (pose === 'working' || holdTablet) {
        leftArmRef.current.rotation.x = -0.78;
        leftArmRef.current.rotation.z = -0.1;
        rightArmRef.current.rotation.x = -0.88 + Math.sin(t * 3.8) * 0.14;
        rightArmRef.current.rotation.z = 0.16;
      } else if (pose === 'flying') {
        leftArmRef.current.rotation.x = 0.25;
        rightArmRef.current.rotation.x = 0.25;
        leftArmRef.current.rotation.z = 0.35 + Math.sin(t * 4) * 0.05;
        rightArmRef.current.rotation.z = -0.35 - Math.sin(t * 4) * 0.05;
      } else {
        leftArmRef.current.rotation.x = Math.sin(t * 1.6) * 0.08;
        rightArmRef.current.rotation.x = -Math.sin(t * 1.6) * 0.08;
        leftArmRef.current.rotation.z = 0.12;
        rightArmRef.current.rotation.z = -0.12;
      }
    }

    if (bookRef.current) {
      bookRef.current.position.y = 0.64 + Math.sin(t * 3.2) * 0.03;
      bookRef.current.rotation.y = Math.sin(t * 1.2) * 0.15;
    }

    if (auraRingRef.current) {
      auraRingRef.current.visible = pose === 'flying' || pose === 'celebrate';
      auraRingRef.current.rotation.z = t * 2.6;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={bodyRef}>
        {/* === BOOTS & LEGS === */}
        {[-0.09, 0.09].map((lx, i) => (
          <group key={i} position={[lx, 0.2, 0]}>
            <mesh position={[0, 0.04, 0]} castShadow>
              <cylinderGeometry args={[0.052, 0.046, 0.34, 12]} />
              <meshStandardMaterial color="#1E1B3A" roughness={0.65} />
            </mesh>
            {/* Polished Leather Boot with Gold Cuff */}
            <mesh position={[0, -0.13, 0.035]} castShadow>
              <boxGeometry args={[0.1, 0.1, 0.18]} />
              <meshPhysicalMaterial color="#451A03" roughness={0.35} clearcoat={0.5} />
            </mesh>
            <mesh position={[0, -0.07, 0.01]}>
              <cylinderGeometry args={[0.058, 0.055, 0.03, 12]} />
              <meshStandardMaterial color="#F5C556" metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        ))}

        {/* === FLARED ROYAL VELVET COAT & GOLD TRIM === */}
        <mesh geometry={coatGeo} position={[0, 0.34, 0]} castShadow>
          <meshPhysicalMaterial
            color={suitColor}
            roughness={0.52}
            metalness={0.12}
            sheen={0.85}
            sheenColor="#C4B5FD"
          />
        </mesh>

        {/* Gold Sash Belt + Jeweled Clasp */}
        <mesh position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.16, 0.025, 10, 24]} />
          <meshStandardMaterial color="#F5C556" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.65, 0.17]}>
          <octahedronGeometry args={[0.045, 0]} />
          <meshStandardMaterial color={visorColor} emissive={visorColor} emissiveIntensity={1.8} />
        </mesh>

        {/* Ornate High Velvet Collar & Golden Brooch */}
        <mesh position={[0, 0.96, -0.02]}>
          <cylinderGeometry args={[0.14, 0.12, 0.1, 14, 1, true, Math.PI * 0.25, Math.PI * 1.5]} />
          <meshStandardMaterial
            color={accentColor}
            metalness={0.75}
            roughness={0.25}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 0.9, 0.16]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1.2} />
        </mesh>

        {/* Flowing Silken Cape */}
        <mesh ref={capeRef} position={[0, 0.68, -0.18]} rotation={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.38, 0.62, 0.035]} />
          <meshPhysicalMaterial
            color={accentColor}
            roughness={0.45}
            metalness={0.25}
            sheen={0.9}
            sheenColor="#FEF08A"
          />
        </mesh>

        {/* === ARMS WITH GOLDEN EPAULETTES & CUFFS === */}
        {[-0.22, 0.22].map((ax, i) => (
          <group
            key={i}
            ref={i === 0 ? leftArmRef : rightArmRef}
            position={[ax, 0.9, 0]}
          >
            {/* Golden Shoulder Epaulette */}
            <mesh castShadow>
              <sphereGeometry args={[0.075, 14, 14]} />
              <meshStandardMaterial color="#F5C556" metalness={0.88} roughness={0.2} />
            </mesh>
            {/* Tailored Sleeve */}
            <mesh position={[0, -0.17, 0.01]} castShadow>
              <capsuleGeometry args={[0.048, 0.24, 8, 12]} />
              <meshPhysicalMaterial color={suitColor} roughness={0.55} sheen={0.7} />
            </mesh>
            {/* Gold Wrist Cuff */}
            <mesh position={[0, -0.31, 0.02]}>
              <cylinderGeometry args={[0.055, 0.052, 0.04, 12]} />
              <meshStandardMaterial color="#F5C556" metalness={0.88} roughness={0.2} />
            </mesh>
            {/* Warm Human Hand */}
            <mesh position={[0, -0.37, 0.03]}>
              <sphereGeometry args={[0.046, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.55} />
            </mesh>
          </group>
        ))}

        {/* Floating Illuminated Blueprint Grimoire / Scroll when inspecting */}
        {holdTablet && (
          <group ref={bookRef} position={[0, 0.64, 0.34]} rotation={[-0.45, 0, 0]}>
            {/* Left & Right Glowing Pages */}
            <mesh position={[-0.08, 0, 0]} rotation={[0, 0.22, 0]}>
              <boxGeometry args={[0.15, 0.2, 0.018]} />
              <meshStandardMaterial color="#FEF9C3" emissive="#FDE68A" emissiveIntensity={0.65} />
            </mesh>
            <mesh position={[0.08, 0, 0]} rotation={[0, -0.22, 0]}>
              <boxGeometry args={[0.15, 0.2, 0.018]} />
              <meshStandardMaterial color="#FEF9C3" emissive="#FDE68A" emissiveIntensity={0.65} />
            </mesh>
            {/* Floating Holographic Crystal Above Grimoire */}
            <mesh position={[0, 0.16, 0.06]}>
              <octahedronGeometry args={[0.055, 0]} />
              <meshStandardMaterial color={visorColor} emissive={visorColor} emissiveIntensity={2.0} />
            </mesh>
          </group>
        )}

        {/* === NECK & EXPRESSIVE STYLIZED HUMAN HEAD === */}
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.055, 0.065, 0.09, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.55} />
        </mesh>
        <group ref={headRef} position={[0, 1.17, 0]}>
          {/* Warm Human Head */}
          <mesh castShadow>
            <sphereGeometry args={[0.165, 24, 24]} />
            <meshStandardMaterial color={skinColor} roughness={0.52} />
          </mesh>

          {/* Expressive Eyes with White Highlight */}
          {[-0.056, 0.056].map((ex, idx) => (
            <group key={idx} position={[ex, 0.01, 0.145]}>
              <mesh>
                <sphereGeometry args={[0.025, 12, 12]} />
                <meshStandardMaterial color="#1E1B4B" roughness={0.15} />
              </mesh>
              <mesh position={[0.008, 0.008, 0.019]}>
                <sphereGeometry args={[0.009, 8, 8]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1.2} />
              </mesh>
            </group>
          ))}

          {/* Subtle Warm Smile / Nose Sculpt */}
          <mesh position={[0, -0.02, 0.162]}>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>

          {/* Sculpted Swept Hair + Crown Diadem */}
          <mesh position={[0, 0.045, -0.025]} castShadow>
            <sphereGeometry args={[0.175, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={hairColor} roughness={0.62} />
          </mesh>
          {/* Side Hair Locks */}
          <mesh position={[-0.14, -0.01, 0.03]}>
            <capsuleGeometry args={[0.042, 0.1, 6, 10]} />
            <meshStandardMaterial color={hairColor} roughness={0.62} />
          </mesh>
          <mesh position={[0.14, -0.01, 0.03]}>
            <capsuleGeometry args={[0.042, 0.1, 6, 10]} />
            <meshStandardMaterial color={hairColor} roughness={0.62} />
          </mesh>
          {/* Styled Top Hair Crest */}
          <mesh position={[0.02, 0.16, 0.05]} rotation={[0.25, 0.1, -0.2]}>
            <capsuleGeometry args={[0.055, 0.12, 6, 10]} />
            <meshStandardMaterial color={hairColor} roughness={0.62} />
          </mesh>
          {/* Golden Architect Circlet Crown with Gem */}
          <mesh position={[0, 0.1, 0.01]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
            <torusGeometry args={[0.165, 0.014, 8, 24]} />
            <meshStandardMaterial color="#F5C556" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.12, 0.168]}>
            <octahedronGeometry args={[0.028, 0]} />
            <meshStandardMaterial color={visorColor} emissive={visorColor} emissiveIntensity={2.0} />
          </mesh>
        </group>

        {/* Golden Celestial Levitation Halo Underneath When Flying or Celebrating */}
        <mesh ref={auraRingRef} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} visible={false}>
          <torusGeometry args={[0.38, 0.022, 10, 28]} />
          <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={2.0} />
        </mesh>
      </group>
    </group>
  );
};

interface ExplorerAvatarProps {
  targetPosition: [number, number, number];
  celebrateKey: number;
}

/**
 * The player's fancy 3D Grand .NET Architect Explorer — gracefully glides on golden
 * stardust between islands, reads an illuminated blueprint grimoire, and celebrates wins!
 */
export const ExplorerAvatar: React.FC<ExplorerAvatarProps> = ({
  targetPosition,
  celebrateKey,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const goalVec = useRef(new THREE.Vector3(...targetPosition));
  const celebrateUntil = useRef<number>(0);
  const lastCelebrate = useRef<number>(celebrateKey);
  const poseRef = useRef<'idle' | 'flying' | 'celebrate'>('idle');
  const [pose, setPose] = React.useState<'idle' | 'flying' | 'celebrate'>('idle');

  goalVec.current.set(targetPosition[0], targetPosition[1], targetPosition[2]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (celebrateKey !== lastCelebrate.current) {
      lastCelebrate.current = celebrateKey;
      celebrateUntil.current = t + 1.9;
    }

    if (!rootRef.current) return;
    const cur = rootRef.current.position;
    const dist = cur.distanceTo(goalVec.current);

    cur.lerp(goalVec.current, 0.06);
    if (dist > 0.35) {
      rootRef.current.position.y += Math.min(0.18, dist * 0.015);
      const dx = goalVec.current.x - cur.x;
      const dz = goalVec.current.z - cur.z;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        Math.atan2(dx, dz),
        0.1
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0.22, 0.1);
      if (poseRef.current !== 'flying') {
        poseRef.current = 'flying';
        setPose('flying');
      }
    } else {
      const celebrating = t < celebrateUntil.current;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0, 0.1);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        celebrating ? rootRef.current.rotation.y + 0.1 : 0.45,
        0.08
      );
      const nextPose = celebrating ? 'celebrate' : 'idle';
      if (poseRef.current !== nextPose) {
        poseRef.current = nextPose;
        setPose(nextPose);
      }
    }
  });

  return (
    <group ref={rootRef} position={targetPosition}>
      <HumanoidEngineer
        suitColor="#3B1D7A"
        accentColor="#F5C556"
        visorColor="#38BDF8"
        hairColor="#2D1B12"
        skinColor="#F3C6A5"
        scale={0.78}
        pose={pose}
        holdTablet={pose === 'idle'}
      />
    </group>
  );
};
