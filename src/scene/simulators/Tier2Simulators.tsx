import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { GlbAsset } from '../GlbAsset';
import { getProceduralTextures } from '../textures';
import { SimProps } from './Tier1Simulators';

/* ============================================================================
 * 4. LINQ FACTORY — Sculpted CC0 Drive Cogs + Beveled Pipeline + Optical Where/Select Arches
 * ============================================================================ */
export const LinqFactorySim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const cogLRef = useRef<THREE.Group>(null);
  const cogRRef = useRef<THREE.Group>(null);
  const itemRefs = useRef<(THREE.Group | null)[]>([]);
  const pressCrystalRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isPaused = cue === 'linq-idle' && actionPulse === 0;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (!isPaused) {
      if (cogLRef.current) cogLRef.current.rotation.z = -t * 1.4;
      if (cogRRef.current) cogRRef.current.rotation.z = t * 1.4;
    }
    if (pressCrystalRef.current) {
      const active = cue === 'linq-project' || !isPaused;
      pressCrystalRef.current.position.y = active ? 0.96 - Math.abs(Math.sin(t * 2.8)) * 0.16 : 1.02;
      pressCrystalRef.current.rotation.y = t * 1.2;
    }
    itemRefs.current.forEach((grp, i) => {
      if (!grp) return;
      if (isPaused) {
        grp.position.set(-1.1 + i * 0.28, 0.48, 0);
        grp.scale.setScalar(1);
        return;
      }
      const p = (t * 0.46 + i * 0.33) % 1;
      const rejected = i === 1 && p > 0.38;
      grp.position.x = -1.12 + p * 2.24;
      grp.position.z = rejected ? Math.min(0.68, (p - 0.38) * 2.2) : 0;
      grp.position.y = rejected ? Math.max(0.18, 0.48 - (p - 0.38) * 0.85) : 0.48;
      grp.rotation.y = p > 0.62 && !rejected ? t * 2.6 : 0;
      grp.scale.setScalar(rejected ? 0.65 : 1);
    });
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Elevated Beveled Brass & Obsidian Stream Track */}
      <RoundedBox args={[2.56, 0.16, 0.64]} radius={0.04} smoothness={4} position={[0, 0.3, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#2D2652" metalness={0.35} roughness={0.3} clearcoat={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.39, 0]}>
        <boxGeometry args={[2.46, 0.02, 0.14]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} toneMapped={false} />
      </mesh>

      {/* Two Real Sculpted CC0 Brass Drive Cogs flanking the Pipeline */}
      <group ref={cogLRef} position={[-0.9, 0.36, -0.42]}>
        <GlbAsset model="factory-cog" targetHeight={0.62} fitMode="max" position={[0, -0.31, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </group>
      <group ref={cogRRef} position={[0.9, 0.36, -0.42]}>
        <GlbAsset model="factory-cog" targetHeight={0.62} fitMode="max" position={[0, -0.31, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </group>

      {/* Optical Amber WHERE() Filter Arch */}
      <group position={[-0.38, 0.38, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.36, 0]}>
          <torusGeometry args={[0.48, 0.042, 12, 32, Math.PI]} />
          <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <circleGeometry args={[0.45, 24, 0, Math.PI]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#F59E0B"
            emissiveIntensity={cue === 'linq-filter' ? 2.1 : 1.3}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Amethyst SELECT() Projection Arch + Hovering Transformer Crystal */}
      <group position={[0.42, 0.38, 0]}>
        <mesh position={[0, 0.38, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.52, 0.044, 12, 32, Math.PI]} />
          <meshStandardMaterial
            color="#C084FC"
            emissive="#A855F7"
            emissiveIntensity={cue === 'linq-project' ? 2.0 : 1.35}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={pressCrystalRef} position={[0, 0.96, 0]}>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial
            color="#E9D5FF"
            emissive="#A855F7"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Terminal ToList() Materialization Collector */}
      <group position={[1.18, 0.36, 0]}>
        <RoundedBox args={[0.46, 0.62, 0.7]} radius={0.06} smoothness={4} castShadow>
          <meshPhysicalMaterial
            color="#1E3A3A"
            emissive={accent}
            emissiveIntensity={cue === 'linq-materialize' ? 0.55 : 0.2}
            metalness={0.4}
            roughness={0.24}
            clearcoat={0.7}
          />
        </RoundedBox>
        <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.028, 10, 24]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.85} toneMapped={false} />
        </mesh>
      </group>

      {/* Flowing IEnumerable Data Crystals */}
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          position={[-0.9 + i * 0.45, 0.48, 0]}
        >
          <mesh castShadow>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color={i === 1 ? '#FB7185' : '#38BDF8'}
              emissive={i === 1 ? '#F43F5E' : '#22D3EE'}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ============================================================================
 * 5. ASYNC HARBOR — Real CC0 Sailing Vessels & Lighthouse over Shimmering Crystal Lagoon
 * ============================================================================ */
export const AsyncHarborSim: React.FC<SimProps> = ({ cue, actionPulse = 0, paused = false }) => {
  const ship1Ref = useRef<THREE.Group>(null);
  const ship2Ref = useRef<THREE.Group>(null);
  const beaconBeamRef = useRef<THREE.Group>(null);
  const buoyRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isCancel = cue === 'async-cancel';
  const isYield = cue === 'async-yield' && actionPulse % 2 === 0;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (beaconBeamRef.current) beaconBeamRef.current.rotation.y = t * 1.2;
    if (ship1Ref.current) {
      const targetX = isYield ? -0.08 : -0.02 + ((Math.sin(t * 1.0) + 1) / 2) * 0.62;
      ship1Ref.current.position.x = THREE.MathUtils.lerp(ship1Ref.current.position.x, targetX, 0.075);
      ship1Ref.current.position.y = 0.14 + Math.sin(t * 2.4) * 0.025;
      ship1Ref.current.rotation.z = Math.sin(t * 2.0) * 0.04;
    }
    if (ship2Ref.current) {
      ship2Ref.current.position.x = -0.05 + ((Math.cos(t * 1.0) + 1) / 2) * 0.68;
      ship2Ref.current.position.y = 0.14 + Math.cos(t * 2.4) * 0.025;
      ship2Ref.current.rotation.z = Math.cos(t * 2.0) * 0.04;
    }
    if (buoyRef.current) {
      buoyRef.current.position.y = 0.18 + Math.sin(t * 2.8) * 0.04;
      const buoyS = isYield ? 1.15 + Math.sin(t * 4.5) * 0.04 : 1.0;
      buoyRef.current.scale.setScalar(THREE.MathUtils.lerp(buoyRef.current.scale.x, buoyS, 0.12));
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Rippled Sapphire Lagoon Basin */}
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.62, 42]} />
        <meshPhysicalMaterial
          color="#0284C7"
          emissive="#0369A1"
          emissiveIntensity={0.32}
          bumpMap={tex.oceanBump}
          bumpScale={0.035}
          roughness={0.12}
          metalness={0.14}
          clearcoat={1}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.62, 0.032, 10, 48]} />
        <meshStandardMaterial color="#FDE68A" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Left Alabaster Pier + Real Sculpted CC0 Coastal Lighthouse Tower */}
      <group position={[-1.08, 0, -0.18]}>
        <RoundedBox args={[0.64, 0.22, 1.08]} radius={0.04} smoothness={4} position={[0.04, 0.12, 0.14]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#EFE7D8" roughness={0.35} clearcoat={0.35} />
        </RoundedBox>
        <GlbAsset model="harbor-lighthouse" targetHeight={1.85} position={[-0.04, 0.22, -0.1]} />
        {/* Luminous Bloom Beacon Crown + Rotating Volumetric Beam */}
        <mesh position={[-0.04, 2.02, -0.1]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={2.3} toneMapped={false} />
        </mesh>
        <group ref={beaconBeamRef} position={[-0.04, 2.02, -0.1]}>
          <mesh position={[0.56, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.18, 1.1, 14, 1, true]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#FDE047"
              emissiveIntensity={1.5}
              transparent
              opacity={0.24}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* Two Real Sculpted CC0 Sailing Ships (ThreadPool Worker Vessels) */}
      <group ref={ship1Ref} position={[0.12, 0.14, -0.42]}>
        <GlbAsset model="harbor-ship" targetHeight={0.82} rotation={[0, Math.PI / 2, 0]} />
      </group>
      <group ref={ship2Ref} position={[0.25, 0.14, 0.42]}>
        <GlbAsset model="harbor-ship" targetHeight={0.78} rotation={[0, -Math.PI / 2, 0]} />
      </group>

      {/* Offshore Crystalline Async I/O Telemetry Beacon */}
      <group ref={buoyRef} position={[1.1, 0.18, 0]}>
        <mesh position={[0, 0.1, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.34, 0.22, 10]} />
          <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color={isCancel ? '#F43F5E' : '#38BDF8'}
            emissive={isCancel ? '#F43F5E' : '#22D3EE'}
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.022, 8, 28]} />
          <meshStandardMaterial
            color={isCancel ? '#FB7185' : '#7DD3FC'}
            emissive={isCancel ? '#F43F5E' : '#38BDF8'}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 6. DI HUB — Crystalline Singleton Sanctum + Frosted-Glass Scoped Pavilions + Transient Sparks
 * ============================================================================ */
export const DiHubSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const reactorRing1 = useRef<THREE.Mesh>(null);
  const reactorRing2 = useRef<THREE.Mesh>(null);
  const dronesRef = useRef<THREE.Group>(null);
  const alarmRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isCaptive = cue === 'di-captive' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (reactorRing1.current) {
      reactorRing1.current.rotation.x = t * 0.85;
      reactorRing1.current.rotation.y = t * 0.55;
    }
    if (reactorRing2.current) {
      reactorRing2.current.rotation.z = -t * 1.05;
      reactorRing2.current.rotation.x = t * 0.4;
    }
    if (dronesRef.current) dronesRef.current.rotation.y = t * 0.8;
    if (alarmRef.current) {
      const targetS = isCaptive ? 1 + Math.sin(t * 3.8) * 0.07 : 0.001;
      const nextS = THREE.MathUtils.lerp(alarmRef.current.scale.x, targetS, 0.14);
      alarmRef.current.scale.set(nextS, nextS, 1);
      alarmRef.current.visible = nextS > 0.02;
    }
  });

  const renderScopedDome = (x: number, z: number) => (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.48, 0.2, 16]} />
        <meshPhysicalMaterial color="#312A56" metalness={0.32} roughness={0.3} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={1.65} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#BAE6FD"
          transparent
          opacity={0.26}
          roughness={0.05}
          clearcoat={1}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.41, 0.024, 10, 32]} />
        <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={1.7} toneMapped={false} />
      </mesh>
    </group>
  );

  return (
    <group position={[0, 0.05, 0]}>
      {/* Stepped Hexagonal Singleton Sanctum Plinth */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.46, 0.62, 0.4, 8]} />
        <meshPhysicalMaterial color="#312A56" metalness={0.32} roughness={0.3} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.48, 0.032, 10, 32]} />
        <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Radiant Singleton Crystal Core + Gold/Violet Astrolabe Rings */}
      <group position={[0, 1.18, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial
            color={isCaptive ? '#F43F5E' : accent}
            emissive={isCaptive ? '#F43F5E' : accent}
            emissiveIntensity={1.85}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={reactorRing1}>
          <torusGeometry args={[0.52, 0.032, 12, 42]} />
          <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh ref={reactorRing2}>
          <torusGeometry args={[0.42, 0.024, 10, 36]} />
          <meshStandardMaterial
            color={isCaptive ? '#FB7185' : '#C084FC'}
            emissive={isCaptive ? '#F43F5E' : '#A855F7'}
            emissiveIntensity={1.75}
            toneMapped={false}
          />
        </mesh>
      </group>

      {renderScopedDome(-0.96, 0.34)}
      {renderScopedDome(0.96, -0.34)}

      {/* Orbiting Golden Transient Sparks */}
      <group ref={dronesRef} position={[0, 1.18, 0]}>
        {[0, 2.09, 4.18].map((ang, i) => (
          <group key={i} position={[Math.cos(ang) * 1.0, 0.08, Math.sin(ang) * 1.0]}>
            <mesh>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={2.0} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Captive Dependency Alert Ring */}
      <mesh ref={alarmRef} position={[0, 1.18, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.001, 0.001, 1]} visible={false}>
        <torusGeometry args={[0.88, 0.048, 10, 36]} />
        <meshStandardMaterial color="#F43F5E" emissive="#F43F5E" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 7. DESIGN PATTERNS STUDIO — Real CC0 Classical Fountain + Strategy Crystal + Decorator Halos
 * ============================================================================ */
export const DesignPatternsSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const coreRef = useRef<THREE.Mesh>(null);
  const shell1Ref = useRef<THREE.Mesh>(null);
  const shell2Ref = useRef<THREE.Mesh>(null);
  const batonRef = useRef<THREE.Mesh>(null);

  const isDecorator = cue === 'pattern-decorator' || actionPulse % 2 === 1;
  const isStrategy = cue === 'pattern-strategy';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.95;
      coreRef.current.position.y = 1.32 + Math.sin(t * 2.0) * 0.05;
      const coreS = isStrategy ? 1.25 : 1.0;
      coreRef.current.scale.setScalar(THREE.MathUtils.lerp(coreRef.current.scale.x, coreS, 0.12));
    }
    if (shell1Ref.current) {
      shell1Ref.current.rotation.x = t * 0.72;
      shell1Ref.current.rotation.y = t * 0.5;
      const s1 = isDecorator ? 1.18 : 0.94;
      shell1Ref.current.scale.setScalar(THREE.MathUtils.lerp(shell1Ref.current.scale.x, s1, 0.12));
    }
    if (shell2Ref.current) {
      shell2Ref.current.rotation.z = -t * 0.62;
      shell2Ref.current.rotation.y = -t * 0.42;
      const s2 = isDecorator ? 1.22 : 0.92;
      shell2Ref.current.scale.setScalar(THREE.MathUtils.lerp(shell2Ref.current.scale.x, s2, 0.12));
    }
    if (batonRef.current) {
      const u = (t * 0.58) % 1;
      batonRef.current.position.x = -0.88 + u * 1.76;
      batonRef.current.position.y = 0.46 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.18;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Real Sculpted CC0 Classical Architectural Fountain Centerpiece */}
      <GlbAsset
        model="patterns-fountain"
        targetHeight={2.05}
        fitMode="max"
        position={[0, 0, -0.1]}
      />

      {/* Levitating Swappable Strategy Crystal above Fountain */}
      <mesh ref={coreRef} position={[0, 1.32, -0.12]} castShadow>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial
          color={isStrategy ? '#38BDF8' : accent}
          emissive={isStrategy ? '#22D3EE' : accent}
          emissiveIntensity={1.85}
          toneMapped={false}
        />
      </mesh>

      {/* Nested Luminous Decorator Wrapper Rings */}
      <mesh ref={shell1Ref} position={[0, 1.32, -0.12]}>
        <torusGeometry args={[0.52, 0.032, 12, 42]} />
        <meshStandardMaterial
          color="#C084FC"
          emissive="#A855F7"
          emissiveIntensity={isDecorator ? 2.0 : 1.3}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={shell2Ref} position={[0, 1.32, -0.12]}>
        <torusGeometry args={[0.72, 0.026, 12, 42]} />
        <meshStandardMaterial
          color="#34D399"
          emissive="#10B981"
          emissiveIntensity={isDecorator ? 1.9 : 1.2}
          toneMapped={false}
        />
      </mesh>

      {/* Foreground Chain-of-Responsibility Golden Obelisks & Gliding Light Baton */}
      <group position={[0, 0, 0.92]}>
        {[-0.88, -0.29, 0.29, 0.88].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 0.18, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.1, 0.36, 6]} />
              <meshStandardMaterial color="#EAB308" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.4, 0]}>
              <octahedronGeometry args={[0.055, 0]} />
              <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={1.6} toneMapped={false} />
            </mesh>
          </group>
        ))}
        <mesh ref={batonRef} position={[-0.88, 0.48, 0]}>
          <sphereGeometry args={[0.095, 16, 16]} />
          <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={2.1} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};
