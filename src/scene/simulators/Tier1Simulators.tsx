import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { GlbAsset } from '../GlbAsset';
import { getProceduralTextures } from '../textures';

export interface SimProps {
  cue: string;
  accent: string;
  active: boolean;
  actionPulse?: number;
  paused?: boolean;
}

/* ============================================================================
 * 1. TYPE FOUNDRY — Sculpted Stack Altar + Real CC0 Forge Cog + Frosted-Glass Heap Sanctum
 * ============================================================================ */
export const TypeFoundrySim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const cogRef = useRef<THREE.Group>(null);
  const valueCrystalRef = useRef<THREE.Mesh>(null);
  const copyIngotRef = useRef<THREE.Mesh>(null);
  const heapCoreRef = useRef<THREE.Group>(null);
  const boxingOrbRef = useRef<THREE.Group>(null);

  const tex = useMemo(() => getProceduralTextures(), []);

  // Luminous arched energy conduit linking Stack Altar to Managed Heap Sanctum
  const conduitGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, 0.56, -0.05),
      new THREE.Vector3(0.0, 1.18, -0.18),
      new THREE.Vector3(0.76, 0.72, -0.05),
    ]);
    return new THREE.TubeGeometry(curve, 28, 0.028, 12, false);
  }, []);

  const isStackStep = cue === 'stack-value' || cue === 'stack-copy' || cue === 'idle';
  const isCopy = cue === 'stack-copy' || cue === 'boxing' || cue === 'record-clone';
  const isBoxing = cue === 'boxing' || actionPulse % 2 === 1;
  const isRecord = cue === 'record-clone';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (cogRef.current) {
      cogRef.current.rotation.z = t * (isStackStep ? 0.75 : 0.25);
    }
    if (valueCrystalRef.current) {
      valueCrystalRef.current.position.y = 0.54 + Math.sin(t * 2.2) * 0.04;
      valueCrystalRef.current.rotation.y = t * 0.5;
    }
    if (copyIngotRef.current) {
      const targetScale = isCopy ? 1 : 0.001;
      const s = THREE.MathUtils.lerp(copyIngotRef.current.scale.x, targetScale, 0.14);
      copyIngotRef.current.scale.setScalar(s);
      copyIngotRef.current.visible = s > 0.02;
      if (s > 0.02) copyIngotRef.current.rotation.y = -t * 0.65;
    }
    if (heapCoreRef.current) {
      heapCoreRef.current.position.y = 1.04 + Math.sin(t * 1.7) * 0.07;
      heapCoreRef.current.rotation.y = t * 0.6;
    }
    if (boxingOrbRef.current) {
      const targetScale = isBoxing || isRecord ? 1 : 0.001;
      const s = THREE.MathUtils.lerp(boxingOrbRef.current.scale.x, targetScale, 0.14);
      boxingOrbRef.current.scale.setScalar(s);
      boxingOrbRef.current.visible = s > 0.02;
      if (s > 0.02) {
        const p = (t * 0.5) % 1;
        boxingOrbRef.current.position.x = THREE.MathUtils.lerp(-0.68, 0.78, p);
        boxingOrbRef.current.position.y = 1.15 + Math.sin(p * Math.PI) * 0.45;
        boxingOrbRef.current.rotation.y = t * 2.1;
      }
    }
  });

  return (
    <group position={[0, 0.06, 0]}>
      {/* === LEFT: CHAMFERED STACK VALUE ALTAR + SCULPTED CC0 FORGE COG === */}
      <group position={[-0.78, 0, -0.05]}>
        <RoundedBox args={[0.98, 0.26, 0.88]} radius={0.05} smoothness={4} position={[0, 0.13, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.28} clearcoat={0.5} />
        </RoundedBox>
        <RoundedBox args={[0.76, 0.12, 0.68]} radius={0.03} smoothness={4} position={[0, 0.3, 0]} castShadow>
          <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.88} roughness={0.22} />
        </RoundedBox>

        {/* Sculpted CC0 Forge Cog Wheel mounted cleanly behind the Stack Altar */}
        <group ref={cogRef} position={[0, 0.92, -0.34]}>
          <GlbAsset model="factory-cog" targetHeight={0.95} fitMode="max" position={[0, -0.47, 0]} rotation={[Math.PI / 2, 0, 0]} />
        </group>

        {/* Primary Value-Type Beveled Crystal Block */}
        <mesh ref={valueCrystalRef} position={[0, 0.54, 0.05]} castShadow>
          <RoundedBox args={[0.38, 0.28, 0.38]} radius={0.05} smoothness={4}>
            <meshPhysicalMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={1.25}
              metalness={0.25}
              roughness={0.14}
              clearcoat={1}
              toneMapped={false}
            />
          </RoundedBox>
        </mesh>

        {/* Independent Copy Ingot (appears on stack-copy / boxing / record cues) */}
        <mesh ref={copyIngotRef} position={[0, 0.94, 0.05]} castShadow scale={0.001} visible={false}>
          <RoundedBox args={[0.32, 0.22, 0.32]} radius={0.04} smoothness={4}>
            <meshPhysicalMaterial
              color="#38BDF8"
              emissive="#38BDF8"
              emissiveIntensity={1.45}
              roughness={0.12}
              clearcoat={1}
              toneMapped={false}
            />
          </RoundedBox>
        </mesh>
      </group>

      {/* === CENTER: LUMINOUS ENERGY CONDUIT === */}
      <mesh geometry={conduitGeo}>
        <meshStandardMaterial
          color={isBoxing ? '#F43F5E' : isRecord ? '#10B981' : '#C084FC'}
          emissive={isBoxing ? '#F43F5E' : isRecord ? '#10B981' : '#A855F7'}
          emissiveIntensity={1.65}
          toneMapped={false}
        />
      </mesh>

      {/* === RIGHT: FROSTED-GLASS MANAGED HEAP SANCTUM === */}
      <group position={[0.78, 0, -0.05]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.5, 0.58, 0.28, 12]} />
          <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.3} clearcoat={0.5} />
        </mesh>
        <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.032, 10, 36]} />
          <meshStandardMaterial
            color={isRecord ? '#10B981' : '#C084FC'}
            emissive={isRecord ? '#10B981' : '#A855F7'}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {/* Crystal Glass Containment Cylinder */}
        <mesh position={[0, 0.94, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 1.24, 28, 1, true]} />
          <meshPhysicalMaterial
            color="#E9D5FF"
            transparent
            opacity={0.22}
            roughness={0.06}
            metalness={0.1}
            clearcoat={1}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 1.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.038, 12, 36]} />
          <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Levitating Managed Heap Reference Crystal */}
        <group ref={heapCoreRef} position={[0, 1.04, 0]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.28, 0]} />
            <meshPhysicalMaterial
              color={isRecord ? '#34D399' : '#A855F7'}
              emissive={isRecord ? '#10B981' : '#9333EA'}
              emissiveIntensity={1.5}
              roughness={0.12}
              clearcoat={1}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[0.38, 0.02, 10, 32]} />
            <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.55} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Boxing Allocation Transfer Crystal */}
      <group ref={boxingOrbRef} position={[0, 1.35, 0.25]} scale={0.001} visible={false}>
        <mesh>
          <octahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial
            color={isBoxing ? '#F43F5E' : '#10B981'}
            emissive={isBoxing ? '#F43F5E' : '#10B981'}
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 2. OOP CITADEL — Real Sculpted CC0 Castle Towers & Gate + Luminous Interface Halo & Prism
 * ============================================================================ */
export const OopCitadelSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  const prismRef = useRef<THREE.Group>(null);
  const shieldRef = useRef<THREE.Mesh>(null);

  const isSealed = cue === 'sealed-boost' || actionPulse % 2 === 1;
  const isPrism = cue === 'pattern-prism';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const targetX = Math.sin(t * 2.0) > 0 ? 0.88 : -0.88;
      pulseRef.current.position.x = THREE.MathUtils.lerp(pulseRef.current.position.x, targetX, 0.075);
      pulseRef.current.position.y = 1.48 + Math.abs(Math.cos(t * 2.0)) * 0.36;
    }
    if (prismRef.current) {
      prismRef.current.rotation.y = t * 1.05;
      prismRef.current.position.y = 0.72 + Math.sin(t * 2.1) * 0.05;
      const targetS = isPrism ? 1.35 : 1.0;
      const nextS = THREE.MathUtils.lerp(prismRef.current.scale.x, targetS, 0.12);
      prismRef.current.scale.setScalar(nextS);
    }
    if (shieldRef.current) {
      shieldRef.current.rotation.y = -t * 0.8;
      const targetS = isSealed ? 1 : 0.001;
      const nextS = THREE.MathUtils.lerp(shieldRef.current.scale.x, targetS, 0.14);
      shieldRef.current.scale.setScalar(nextS);
      shieldRef.current.visible = nextS > 0.02;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Left Real CC0 Sculpted Fortress Tower (Concrete Implementation A) */}
      <GlbAsset
        model="citadel-tower"
        targetHeight={2.05}
        position={[-0.92, 0, -0.18]}
        rotation={[0, 0.35, 0]}
      />

      {/* Right Real CC0 Sculpted Fortress Tower (Concrete Implementation B + optional Sealed Halo) */}
      <group position={[0.92, 0, -0.18]}>
        <GlbAsset model="citadel-tower" targetHeight={2.05} rotation={[0, -0.35, 0]} />
        <mesh ref={shieldRef} position={[0, 1.05, 0]} scale={0.001} visible={false}>
          <cylinderGeometry args={[0.52, 0.56, 2.1, 6, 1, true]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={1.85}
            wireframe
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Center Real CC0 Castle Gate (Interface Contract Entrance) */}
      <GlbAsset
        model="citadel-gate"
        targetHeight={1.15}
        position={[0, 0, -0.22]}
        rotation={[0, Math.PI / 2, 0]}
      />

      {/* Luminous Golden & Violet Interface Contract Halo Arch linking Twin Keeps */}
      <group position={[0, 1.28, -0.18]}>
        <mesh>
          <torusGeometry args={[0.92, 0.032, 12, 48, Math.PI]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={1.75}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.94, 0]} rotation={[0, 0, Math.PI / 4]}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#F59E0B"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Polymorphic Dispatch Orb gliding across Interface Arch */}
      <mesh ref={pulseRef} position={[0, 1.55, -0.1]}>
        <sphereGeometry args={[0.11, 18, 18]} />
        <meshStandardMaterial
          color="#FEF08A"
          emissive="#F59E0B"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {/* Foreground Pattern-Matching Amber Crystal Prism on Stepped Brass Pedestal */}
      <group position={[0, 0, 0.78]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.3, 0.28, 8]} />
          <meshStandardMaterial color="#EAB308" metalness={0.86} roughness={0.22} />
        </mesh>
        <group ref={prismRef} position={[0, 0.72, 0]}>
          <mesh>
            <octahedronGeometry args={[0.24, 0]} />
            <meshPhysicalMaterial
              color="#FBBF24"
              emissive="#F59E0B"
              emissiveIntensity={isPrism ? 2.0 : 1.35}
              roughness={0.08}
              clearcoat={1}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/* ============================================================================
 * 3. GENERICS & COLLECTIONS ARENA — Celestial <T> Astrolabe Gimbal + Glass Hash Silos
 * ============================================================================ */
export const GenericsArenaSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const outerGimbalRef = useRef<THREE.Mesh>(null);
  const innerGimbalRef = useRef<THREE.Mesh>(null);
  const coreShapeRef = useRef<THREE.Mesh>(null);
  const keyOrbRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isBucket = cue === 'hash-bucket' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (outerGimbalRef.current) outerGimbalRef.current.rotation.y = t * 0.75;
    if (innerGimbalRef.current) {
      innerGimbalRef.current.rotation.x = t * 1.05;
      innerGimbalRef.current.rotation.z = t * 0.45;
    }
    if (coreShapeRef.current) {
      coreShapeRef.current.rotation.y = -t * 1.2;
      coreShapeRef.current.rotation.x = t * 0.6;
    }
    if (keyOrbRef.current) {
      const bucketIdx = Math.floor((t * 0.85) % 3) - 1;
      const drop = (t * 0.85) % 1;
      keyOrbRef.current.position.x = THREE.MathUtils.lerp(
        keyOrbRef.current.position.x,
        bucketIdx * 0.78,
        0.16
      );
      keyOrbRef.current.position.y = 1.24 - drop * 0.78;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Twin Sculpted Alabaster & Brass Observatory Pillars */}
      {[-1.08, 1.08].map((x, i) => (
        <group key={i} position={[x, 0, -0.32]}>
          <RoundedBox args={[0.2, 1.56, 0.24]} radius={0.04} smoothness={4} position={[0, 0.78, 0]} castShadow>
            <meshPhysicalMaterial color="#312A56" metalness={0.3} roughness={0.32} clearcoat={0.4} />
          </RoundedBox>
          <mesh position={[0, 1.6, 0]}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Crown Arch connecting Pillars */}
      <RoundedBox args={[2.32, 0.12, 0.22]} radius={0.04} smoothness={4} position={[0, 1.58, -0.32]} castShadow>
        <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.88} roughness={0.22} />
      </RoundedBox>

      {/* Reified <T> Celestial Astrolabe Gimbal */}
      <group position={[0, 1.64, 0.05]}>
        <mesh ref={outerGimbalRef}>
          <torusGeometry args={[0.52, 0.032, 14, 48]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.55} toneMapped={false} />
        </mesh>
        <mesh ref={innerGimbalRef}>
          <torusGeometry args={[0.38, 0.025, 12, 36]} />
          <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={1.7} toneMapped={false} />
        </mesh>
        <mesh ref={coreShapeRef}>
          <icosahedronGeometry args={[0.22, 0]} />
          <meshPhysicalMaterial
            color="#7DD3FC"
            emissive="#38BDF8"
            emissiveIntensity={1.5}
            roughness={0.1}
            clearcoat={1}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 3 Frosted-Glass Dictionary Hash Bucket Silos */}
      {[-0.78, 0, 0.78].map((x, idx) => {
        const highlight = isBucket && idx === 1;
        return (
          <group key={idx} position={[x, 0, 0.22]}>
            <mesh position={[0, 0.13, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.28, 0.34, 0.26, 12]} />
              <meshPhysicalMaterial color="#312A56" metalness={0.32} roughness={0.3} clearcoat={0.4} />
            </mesh>
            <mesh position={[0, 0.52, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.58, 24, 1, true]} />
              <meshPhysicalMaterial
                color={highlight ? '#6EE7B7' : '#C7D2FE'}
                transparent
                opacity={0.28}
                roughness={0.05}
                clearcoat={1}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.24, 16]} />
              <meshStandardMaterial
                color={highlight ? '#10B981' : accent}
                emissive={highlight ? '#10B981' : accent}
                emissiveIntensity={highlight ? 1.9 : 1.2}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.83, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.25, 0.032, 10, 28]} />
              <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        );
      })}

      {/* O(1) Key Routing Orb */}
      <mesh ref={keyOrbRef} position={[0, 1.0, 0.22]}>
        <sphereGeometry args={[0.11, 18, 18]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#22D3EE"
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};
