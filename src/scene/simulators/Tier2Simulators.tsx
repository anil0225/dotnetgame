import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HumanoidEngineer } from '../RealisticAvatar';
import { getProceduralTextures } from '../textures';
import { SimProps } from './Tier1Simulators';

/* ============================================================================
 * 4. LINQ FACTORY — Industrial Hazard-Striped Slat Conveyor + Laser Scanner + Operator
 * ============================================================================ */
export const LinqFactorySim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const rollerRefs = useRef<(THREE.Mesh | null)[]>([]);
  const itemRefs = useRef<(THREE.Group | null)[]>([]);
  const pressHeadRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isPaused = cue === 'linq-idle' && actionPulse === 0;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (!isPaused) {
      rollerRefs.current.forEach((r) => {
        if (r) r.rotation.z = -t * 3.8;
      });
    }
    if (pressHeadRef.current) {
      const active = cue === 'linq-project' || !isPaused;
      pressHeadRef.current.position.y = active ? 0.86 - Math.abs(Math.sin(t * 3.4)) * 0.18 : 0.92;
    }
    itemRefs.current.forEach((grp, i) => {
      if (!grp) return;
      if (isPaused) {
        grp.position.set(-1.12 + i * 0.24, 0.48, -0.1);
        grp.scale.setScalar(1);
        return;
      }
      const p = (t * 0.5 + i * 0.33) % 1;
      const rejected = i === 1 && p > 0.38;
      grp.position.x = -1.15 + p * 2.25;
      grp.position.z = -0.1 + (rejected ? Math.min(0.62, (p - 0.38) * 2.3) : 0);
      grp.position.y = rejected ? Math.max(0.18, 0.48 - (p - 0.38) * 0.9) : 0.48;
      grp.rotation.y = p > 0.65 && !rejected ? t * 3 : 0;
      grp.scale.setScalar(rejected ? 0.65 : 1);
    });
  });

  return (
    <group position={[0, 0.06, 0]}>
      <group position={[0, 0, -0.1]}>
        <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.14, 0.66]} />
          <meshPhysicalMaterial map={tex.hazardStripes} color="#CBD5E1" metalness={0.7} roughness={0.35} />
        </mesh>
        {[-1.05, 0, 1.05].map((x, i) => (
          <mesh key={i} position={[x, 0.14, 0]} castShadow>
            <boxGeometry args={[0.14, 0.28, 0.6]} />
            <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.32} />
          </mesh>
        ))}
        {[-1.1, -0.7, -0.3, 0.1, 0.5, 0.9].map((x, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              rollerRefs.current[idx] = el;
            }}
            position={[x, 0.39, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.045, 0.045, 0.58, 12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.94} roughness={0.18} />
          </mesh>
        ))}

        {/* Optical Laser WHERE Filter Gantry */}
        <group position={[-0.36, 0, 0]}>
          <mesh position={[0, 0.68, -0.38]} castShadow>
            <boxGeometry args={[0.12, 0.96, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.68, 0.38]} castShadow>
            <boxGeometry args={[0.12, 0.96, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh position={[0, 1.14, 0]} castShadow>
            <boxGeometry args={[0.2, 0.14, 0.88]} />
            <meshStandardMaterial map={tex.brushedBrass} metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[0.02, 0.72, 0.64]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={cue === 'linq-filter' ? 2.2 : 0.95}
              transparent
              opacity={0.36}
            />
          </mesh>
        </group>

        {/* Hydraulic SELECT Projection Press */}
        <group position={[0.42, 0, 0]}>
          <mesh position={[0, 1.18, 0]} castShadow>
            <boxGeometry args={[0.46, 0.22, 0.82]} />
            <meshPhysicalMaterial color="#312E81" metalness={0.78} roughness={0.25} />
          </mesh>
          <mesh ref={pressHeadRef} position={[0, 0.86, 0]}>
            <boxGeometry args={[0.36, 0.18, 0.56]} />
            <meshStandardMaterial
              color="#A855F7"
              emissive="#A855F7"
              emissiveIntensity={cue === 'linq-project' ? 1.8 : 0.75}
            />
          </mesh>
        </group>

        {/* Terminal Materialization Crate */}
        <group position={[1.18, 0.34, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.56, 0.74]} />
            <meshPhysicalMaterial
              map={tex.serverRack}
              color="#6EE7B7"
              emissive={accent}
              emissiveIntensity={cue === 'linq-materialize' ? 0.65 : 0.2}
              metalness={0.65}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[0.52, 0.06, 0.78]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
          </mesh>
        </group>
      </group>

      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          position={[-0.9 + i * 0.45, 0.48, -0.1]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.2, 0.22]} />
            <meshPhysicalMaterial
              color={i === 1 ? '#F43F5E' : '#22D3EE'}
              emissive={i === 1 ? '#F43F5E' : '#0EA5E9'}
              emissiveIntensity={0.65}
              metalness={0.45}
              roughness={0.18}
              clearcoat={0.85}
            />
          </mesh>
        </group>
      ))}

      {/* Royal LINQ Artisan */}
      <HumanoidEngineer
        position={[-0.65, 0.02, 0.88]}
        rotation={[0, 0.35, 0]}
        suitColor="#065F46"
        accentColor="#F5C556"
        visorColor="#34D399"
        hairColor="#3B2314"
        skinColor="#F1C29B"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};

/* ============================================================================
 * 5. ASYNC HARBOR — Rippled Ocean + Sculpted Cargo Ships + Lighthouse + Harbor Master NPC
 * ============================================================================ */
export const AsyncHarborSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const ship1Ref = useRef<THREE.Group>(null);
  const ship2Ref = useRef<THREE.Group>(null);
  const beaconBeamRef = useRef<THREE.Group>(null);
  const buoyRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  // Sculpted smooth bow hull using LatheGeometry
  const bowGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.09, 0.06),
      new THREE.Vector2(0.13, 0.16),
      new THREE.Vector2(0.14, 0.24),
    ];
    return new THREE.LatheGeometry(pts, 12);
  }, []);

  const isCancel = cue === 'async-cancel';
  const isYield = cue === 'async-yield' && actionPulse % 2 === 0;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (beaconBeamRef.current) beaconBeamRef.current.rotation.y = t * 1.4;
    if (ship1Ref.current) {
      // During async-yield, Ship 1 returns cleanly to the pier to serve the next request while I/O waits offshore!
      const targetX = isYield ? -0.58 : -0.5 + ((Math.sin(t * 1.15) + 1) / 2) * 1.02;
      ship1Ref.current.position.x = THREE.MathUtils.lerp(ship1Ref.current.position.x, targetX, 0.08);
      ship1Ref.current.position.y = 0.22 + Math.sin(t * 2.6) * 0.025;
      ship1Ref.current.rotation.z = Math.sin(t * 2.1) * 0.04;
    }
    if (ship2Ref.current) {
      ship2Ref.current.position.x = -0.45 + ((Math.cos(t * 1.15) + 1) / 2) * 0.96;
      ship2Ref.current.position.y = 0.22 + Math.cos(t * 2.6) * 0.025;
      ship2Ref.current.rotation.z = Math.cos(t * 2.1) * 0.04;
    }
    if (buoyRef.current) {
      buoyRef.current.position.y = 0.24 + Math.sin(t * 3.1) * 0.045;
      buoyRef.current.rotation.z = Math.sin(t * 1.8) * 0.06;
      const buoyS = isYield ? 1.16 + Math.sin(t * 5) * 0.05 : 1.0;
      buoyRef.current.scale.setScalar(THREE.MathUtils.lerp(buoyRef.current.scale.x, buoyS, 0.12));
    }
  });

  const renderShip = (hullColor: string, sailColor: string) => (
    <group>
      {/* Fancy Pearlescent & Gold Yacht Hull */}
      <mesh position={[0, 0.06, 0]} castShadow>
        <boxGeometry args={[0.52, 0.12, 0.24]} />
        <meshPhysicalMaterial color="#F8FAFC" metalness={0.25} roughness={0.18} clearcoat={0.95} />
      </mesh>
      {/* Gold Rub-Rail Trim */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.54, 0.025, 0.26]} />
        <meshStandardMaterial color="#F5C556" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Sculpted Curved Yacht Bow */}
      <mesh geometry={bowGeo} position={[0.46, 0.07, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.9, 1, 0.9]}>
        <meshPhysicalMaterial color={hullColor} metalness={0.35} roughness={0.18} clearcoat={0.9} />
      </mesh>
      {/* Golden Mast & Billowing Silk Sail */}
      <mesh position={[0.02, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.02, 0.5, 10]} />
        <meshStandardMaterial color="#F5C556" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.07, 0.36, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.21, 0.36, 12, 1, true, -Math.PI * 0.38, Math.PI * 0.76]} />
        <meshPhysicalMaterial
          color={sailColor}
          emissive={sailColor}
          emissiveIntensity={0.22}
          roughness={0.38}
          sheen={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Aft Cabin Lantern */}
      <mesh position={[-0.2, 0.18, 0]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={1.9} />
      </mesh>
    </group>
  );

  return (
    <group position={[0, 0.06, 0]}>
      {/* Rippled Ocean Surface with Procedural Wave Bump Map */}
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.5, 36]} />
        <meshPhysicalMaterial
          color="#0284C7"
          emissive="#0369A1"
          emissiveIntensity={0.32}
          bumpMap={tex.oceanBump}
          bumpScale={0.04}
          roughness={0.12}
          metalness={0.18}
          clearcoat={1}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Harbor Pier + Lighthouse + Harbor Master Figure */}
      <group position={[-1.06, 0, 0]}>
        <mesh position={[0.06, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.22, 1.38]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh position={[-0.04, 0.85, -0.42]} castShadow>
          <cylinderGeometry args={[0.13, 0.2, 1.05, 16]} />
          <meshPhysicalMaterial color="#F1F5F9" metalness={0.25} roughness={0.2} clearcoat={0.8} />
        </mesh>
        <mesh position={[-0.04, 0.9, -0.42]}>
          <cylinderGeometry args={[0.156, 0.172, 0.2, 16]} />
          <meshStandardMaterial color="#7C3AED" emissive="#7C3AED" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[-0.04, 1.46, -0.42]}>
          <cylinderGeometry args={[0.13, 0.13, 0.18, 14]} />
          <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={2.0} />
        </mesh>
        <mesh position={[-0.04, 1.63, -0.42]}>
          <coneGeometry args={[0.16, 0.18, 14]} />
          <meshStandardMaterial color="#1E293B" metalness={0.82} roughness={0.2} />
        </mesh>
        <group ref={beaconBeamRef} position={[-0.04, 1.46, -0.42]}>
          <mesh position={[0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.16, 0.95, 12, 1, true]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#FDE047"
              emissiveIntensity={1.2}
              transparent
              opacity={0.24}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Royal Harbor Captain standing on the Marble Quay */}
        <HumanoidEngineer
          position={[0.1, 0.35, 0.38]}
          rotation={[0, 1.35, 0]}
          suitColor="#0C4A6E"
          accentColor="#F5C556"
          visorColor="#38BDF8"
          hairColor="#451A03"
          skinColor="#F3C6A5"
          scale={0.44}
          pose="working"
          holdTablet
          paused={paused}
        />
      </group>

      <group ref={ship1Ref} position={[-0.25, 0.22, -0.32]}>
        {renderShip('#0F172A', '#10B981')}
      </group>
      <group ref={ship2Ref} position={[0.12, 0.22, 0.34]}>
        {renderShip('#1E293B', accent)}
      </group>

      {/* Offshore Async I/O Telemetry Rig */}
      <group ref={buoyRef} position={[1.06, 0.24, 0]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.34, 0.2, 14]} />
          <meshStandardMaterial
            map={isCancel ? undefined : tex.hazardStripes}
            color={isCancel ? '#991B1B' : '#E2E8F0'}
            metalness={0.72}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.04, 0.12, 0.72, 6]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} wireframe />
        </mesh>
        <mesh position={[-0.08, 0.78, 0]} rotation={[0, 0, Math.PI / 3]}>
          <cylinderGeometry args={[0.18, 0.04, 0.08, 16]} />
          <meshPhysicalMaterial color="#F8FAFC" metalness={0.5} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshStandardMaterial
            color={isCancel ? '#F43F5E' : '#22D3EE'}
            emissive={isCancel ? '#F43F5E' : '#22D3EE'}
            emissiveIntensity={2.1}
          />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 6. DI HUB — Tokamak Reactor + Textured Server Rack Scoped Domes + Operator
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
      reactorRing1.current.rotation.x = t * 0.9;
      reactorRing1.current.rotation.y = t * 0.6;
    }
    if (reactorRing2.current) {
      reactorRing2.current.rotation.z = -t * 1.1;
      reactorRing2.current.rotation.x = t * 0.45;
    }
    if (dronesRef.current) dronesRef.current.rotation.y = t * 0.9;
    if (alarmRef.current) {
      const targetS = isCaptive ? 1 + Math.sin(t * 4) * 0.08 : 0.001;
      const nextS = THREE.MathUtils.lerp(alarmRef.current.scale.x, targetS, 0.14);
      alarmRef.current.scale.set(nextS, nextS, 1);
      alarmRef.current.visible = nextS > 0.02;
    }
  });

  const renderScopedDome = (x: number, z: number) => (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.48, 0.2, 16]} />
        <meshStandardMaterial color="#1E293B" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <boxGeometry args={[0.24, 0.36, 0.24]} />
        <meshPhysicalMaterial map={tex.serverRack} color="#E2E8F0" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.39, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#67E8F9"
          transparent
          opacity={0.28}
          roughness={0.06}
          clearcoat={1}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.4, 0.025, 8, 28]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );

  return (
    <group position={[0, 0.06, 0]}>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.56, 0.48, 12]} />
        <meshPhysicalMaterial map={tex.serverRack} color="#CBD5E1" metalness={0.78} roughness={0.25} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const ang = (i * Math.PI) / 2;
        return (
          <mesh key={i} position={[Math.cos(ang) * 0.45, 0.36, Math.sin(ang) * 0.45]} rotation={[0, -ang, 0]}>
            <boxGeometry args={[0.18, 0.44, 0.06]} />
            <meshStandardMaterial map={tex.brushedBrass} metalness={0.9} roughness={0.2} />
          </mesh>
        );
      })}

      <group position={[0, 1.14, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.26, 1]} />
          <meshPhysicalMaterial
            color={isCaptive ? '#F43F5E' : accent}
            emissive={isCaptive ? '#F43F5E' : accent}
            emissiveIntensity={1.6}
            metalness={0.35}
            roughness={0.1}
          />
        </mesh>
        <mesh ref={reactorRing1}>
          <torusGeometry args={[0.46, 0.032, 10, 32]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh ref={reactorRing2}>
          <torusGeometry args={[0.38, 0.025, 10, 28]} />
          <meshStandardMaterial
            color={isCaptive ? '#F43F5E' : '#C084FC'}
            emissive={isCaptive ? '#F43F5E' : '#A855F7'}
            emissiveIntensity={1.5}
          />
        </mesh>
      </group>

      {renderScopedDome(-0.92, 0.32)}
      {renderScopedDome(0.92, -0.35)}

      <group ref={dronesRef} position={[0, 1.12, 0]}>
        {[0, 2.09, 4.18].map((ang, i) => (
          <group key={i} position={[Math.cos(ang) * 0.96, 0.1, Math.sin(ang) * 0.96]}>
            <mesh>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.6} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.16, 0.015, 6, 16]} />
              <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}
      </group>

      <mesh ref={alarmRef} position={[0, 1.14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.001, 0.001, 1]} visible={false}>
        <torusGeometry args={[0.82, 0.052, 10, 32]} />
        <meshStandardMaterial color="#F43F5E" emissive="#F43F5E" emissiveIntensity={1.9} />
      </mesh>

      <HumanoidEngineer
        position={[0.32, 0.02, 0.95]}
        rotation={[0, -0.3, 0]}
        suitColor="#581C87"
        accentColor="#F5C556"
        visorColor="#C084FC"
        hairColor="#1C1917"
        skinColor="#DFAD87"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};

/* ============================================================================
 * 7. DESIGN PATTERNS STUDIO — Engraved Brass Astrolabe Orrery + Snapping Shells + Architect
 * ============================================================================ */
export const DesignPatternsSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const coreRef = useRef<THREE.Mesh>(null);
  const gearRef = useRef<THREE.Group>(null);
  const shell1Ref = useRef<THREE.Mesh>(null);
  const shell2Ref = useRef<THREE.Mesh>(null);
  const batonRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isDecorator = cue === 'pattern-decorator' || actionPulse % 2 === 1;
  const isStrategy = cue === 'pattern-strategy';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 1.05;
      coreRef.current.position.y = 1.08 + Math.sin(t * 2.0) * 0.05;
      const coreS = isStrategy ? 1.24 : 1.0;
      coreRef.current.scale.setScalar(THREE.MathUtils.lerp(coreRef.current.scale.x, coreS, 0.12));
    }
    if (gearRef.current) gearRef.current.rotation.y = -t * 0.5;
    if (shell1Ref.current) {
      shell1Ref.current.rotation.x = t * 0.8;
      shell1Ref.current.rotation.y = t * 0.55;
      const s1 = isDecorator ? 1.18 : 0.92;
      shell1Ref.current.scale.setScalar(THREE.MathUtils.lerp(shell1Ref.current.scale.x, s1, 0.12));
    }
    if (shell2Ref.current) {
      shell2Ref.current.rotation.z = -t * 0.68;
      shell2Ref.current.rotation.y = -t * 0.45;
      const s2 = isDecorator ? 1.22 : 0.9;
      shell2Ref.current.scale.setScalar(THREE.MathUtils.lerp(shell2Ref.current.scale.x, s2, 0.12));
    }
    if (batonRef.current) {
      const u = (t * 0.65) % 1;
      batonRef.current.position.x = -0.95 + u * 1.9;
      batonRef.current.position.y = 0.52 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.16;
    }
  });

  return (
    <group position={[0, 0.06, 0]}>
      <mesh position={[0, 0.16, -0.15]} castShadow>
        <cylinderGeometry args={[0.68, 0.82, 0.32, 16]} />
        <meshPhysicalMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.86} roughness={0.22} clearcoat={0.6} />
      </mesh>
      <group ref={gearRef} position={[0, 0.36, -0.15]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.05, 10, 28]} />
          <meshStandardMaterial map={tex.brushedBrass} metalness={0.92} roughness={0.18} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const ang = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(ang) * 0.68, 0, Math.sin(ang) * 0.68]} rotation={[0, -ang, 0]}>
              <boxGeometry args={[0.1, 0.06, 0.07]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.18} />
            </mesh>
          );
        })}
      </group>

      <mesh ref={coreRef} position={[0, 1.08, -0.15]} castShadow>
        <octahedronGeometry args={[0.32, 0]} />
        <meshPhysicalMaterial
          color={isStrategy ? '#22D3EE' : accent}
          emissive={isStrategy ? '#22D3EE' : accent}
          emissiveIntensity={1.25}
          metalness={0.3}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>

      <mesh ref={shell1Ref} position={[0, 1.08, -0.15]}>
        <torusGeometry args={[0.56, 0.036, 12, 36]} />
        <meshStandardMaterial
          color="#A855F7"
          emissive="#A855F7"
          emissiveIntensity={isDecorator ? 1.7 : 0.75}
          metalness={0.65}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={shell2Ref} position={[0, 1.08, -0.15]}>
        <torusGeometry args={[0.74, 0.028, 12, 36]} />
        <meshStandardMaterial
          color="#10B981"
          emissive="#10B981"
          emissiveIntensity={isDecorator ? 1.6 : 0.6}
          metalness={0.65}
          roughness={0.2}
        />
      </mesh>

      <group position={[0, 0, 0.78]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[2.0, 0.06, 0.16]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
        </mesh>
        {[-0.9, -0.3, 0.3, 0.9].map((x, idx) => (
          <group key={idx} position={[x, 0.22, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.09, 0.12, 0.44, 10]} />
              <meshStandardMaterial map={tex.brushedBrass} metalness={0.88} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1.4} />
            </mesh>
          </group>
        ))}
        <mesh ref={batonRef} position={[-0.9, 0.54, 0]}>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.9} />
        </mesh>
      </group>

      <HumanoidEngineer
        position={[0.98, 0.02, 0.22]}
        rotation={[0, -1.2, 0]}
        suitColor="#78350F"
        accentColor="#FDE08D"
        visorColor="#FDE047"
        hairColor="#292524"
        skinColor="#F3C6A5"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};
