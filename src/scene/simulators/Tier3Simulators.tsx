import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HumanoidEngineer } from '../RealisticAvatar';
import { getProceduralTextures } from '../textures';
import { SimProps } from './Tier1Simulators';

/* ============================================================================
 * 8. CLR STACK & GC ISLAND — Textured Glass Stack Skyscraper + Server Vaults + Twin-Rotor GC Mech
 * ============================================================================ */
export const ClrGcIslandSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const droneRef = useRef<THREE.Group>(null);
  const rotorLRef = useRef<THREE.Mesh>(null);
  const rotorRRef = useRef<THREE.Mesh>(null);
  const deadNodeRef = useRef<THREE.Mesh>(null);
  const gen1NodeRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isLoh = cue === 'gc-loh';
  const isSweep = cue === 'gc-sweep' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (droneRef.current) {
      const goalX = isSweep ? -0.18 : isLoh ? 0.95 : 0.24 + Math.sin(t * 0.95) * 0.65;
      const goalY = isSweep ? 1.46 + Math.sin(t * 3.5) * 0.04 : 1.66 + Math.sin(t * 2.6) * 0.07;
      droneRef.current.position.x = THREE.MathUtils.lerp(droneRef.current.position.x, goalX, 0.09);
      droneRef.current.position.y = THREE.MathUtils.lerp(droneRef.current.position.y, goalY, 0.09);
      droneRef.current.rotation.z = THREE.MathUtils.lerp(
        droneRef.current.rotation.z,
        isSweep ? 0 : -Math.cos(t * 0.95) * 0.1,
        0.1
      );
    }
    if (rotorLRef.current) rotorLRef.current.rotation.z = 0.25 + Math.sin(t * 6.5) * 0.32;
    if (rotorRRef.current) rotorRRef.current.rotation.z = -0.25 - Math.sin(t * 6.5) * 0.32;
    if (deadNodeRef.current) {
      const targetS = isSweep ? 0.05 : 1;
      const nextS = THREE.MathUtils.lerp(deadNodeRef.current.scale.x, targetS, 0.08);
      deadNodeRef.current.scale.setScalar(nextS);
    }
    if (gen1NodeRef.current) {
      const promoS = isSweep ? 1.24 : 1;
      gen1NodeRef.current.scale.setScalar(THREE.MathUtils.lerp(gen1NodeRef.current.scale.x, promoS, 0.1));
    }
  });

  return (
    <group position={[0, 0.06, 0]}>
      {/* Illuminated Glass-Facade Call Stack Skyscraper */}
      <group position={[-0.98, 0, -0.05]}>
        <mesh position={[0, 0.74, 0]} castShadow>
          <boxGeometry args={[0.48, 1.48, 0.48]} />
          <meshPhysicalMaterial
            map={tex.skyscraperGlass}
            color="#E2E8F0"
            emissive="#0EA5E9"
            emissiveIntensity={0.28}
            metalness={0.75}
            roughness={0.18}
            clearcoat={0.85}
          />
        </mesh>
        {[0.24, 0.54, 0.84, 1.14, 1.42].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]}>
            <boxGeometry args={[0.52, 0.04, 0.52]} />
            <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.25} />
          </mesh>
        ))}
        <mesh position={[0, 1.66, 0]}>
          <cylinderGeometry args={[0.015, 0.03, 0.36, 8]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
        </mesh>
      </group>

      {/* Gen 0 Server Terrace */}
      <group position={[-0.18, 0, -0.05]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <boxGeometry args={[0.54, 0.36, 0.78]} />
          <meshPhysicalMaterial map={tex.serverRack} color="#6EE7B7" metalness={0.68} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <boxGeometry args={[0.56, 0.03, 0.8]} />
          <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.2} />
        </mesh>
        <mesh ref={deadNodeRef} position={[0, 0.54, 0]} castShadow>
          <boxGeometry args={[0.24, 0.24, 0.24]} />
          <meshStandardMaterial
            color={isSweep ? '#64748B' : accent}
            emissive={isSweep ? '#334155' : accent}
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* Gen 1 Server Terrace */}
      <group position={[0.42, 0, -0.05]}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[0.48, 0.68, 0.72]} />
          <meshPhysicalMaterial map={tex.serverRack} color="#D8B4FE" metalness={0.68} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.69, 0]}>
          <boxGeometry args={[0.5, 0.03, 0.74]} />
          <meshStandardMaterial color="#A855F7" emissive="#A855F7" emissiveIntensity={1.2} />
        </mesh>
        <mesh ref={gen1NodeRef} position={[0, 0.84, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial color="#C084FC" emissive="#A855F7" emissiveIntensity={0.95} />
        </mesh>
      </group>

      {/* Gen 2 + Hazard-Striped LOH Heavy Platform */}
      <group position={[1.0, 0, -0.05]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[0.52, 0.96, 0.72]} />
          <meshPhysicalMaterial
            map={tex.serverRack}
            color={isLoh ? '#FDA4AF' : '#FCD34D'}
            metalness={0.72}
            roughness={0.26}
          />
        </mesh>
        <mesh position={[0, 0.97, 0]}>
          <boxGeometry args={[0.54, 0.04, 0.74]} />
          <meshStandardMaterial
            color={isLoh ? '#F43F5E' : '#F59E0B'}
            emissive={isLoh ? '#F43F5E' : '#F59E0B'}
            emissiveIntensity={isLoh ? 2.1 : 1.15}
          />
        </mesh>
        <mesh position={[0, 1.18, 0]} castShadow>
          <boxGeometry args={[0.38, 0.32, 0.48]} />
          <meshPhysicalMaterial
            map={tex.hazardStripes}
            color={isLoh ? '#FB7185' : '#FDE047'}
            emissive={isLoh ? '#F43F5E' : '#D97706'}
            emissiveIntensity={isLoh ? 0.9 : 0.3}
            metalness={0.62}
            roughness={0.24}
          />
        </mesh>
      </group>

      {/* Fancy Winged Golden Filigree Collector Sentinel (Replaces Boxy Drone!) */}
      <group ref={droneRef} position={[0.2, 1.66, 0.08]}>
        {/* Sculpted Ivory & Gold Finial Body */}
        <mesh castShadow>
          <octahedronGeometry args={[0.22, 1]} />
          <meshPhysicalMaterial
            map={tex.brushedBrass}
            color="#FDE68A"
            metalness={0.9}
            roughness={0.16}
            clearcoat={1}
          />
        </mesh>
        {/* Radiant Ruby Core Jewel */}
        <mesh position={[0, 0.02, 0.19]}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color="#F43F5E" emissive="#F43F5E" emissiveIntensity={2.3} />
        </mesh>
        {/* Flapping Crystalline Filigree Wings */}
        <mesh ref={rotorLRef} position={[-0.3, 0.06, 0]} rotation={[0, 0, 0.3]}>
          <boxGeometry args={[0.42, 0.03, 0.22]} />
          <meshPhysicalMaterial
            color="#FEF08A"
            emissive="#F59E0B"
            emissiveIntensity={0.65}
            metalness={0.65}
            roughness={0.15}
            transparent
            opacity={0.85}
          />
        </mesh>
        <mesh ref={rotorRRef} position={[0.3, 0.06, 0]} rotation={[0, 0, -0.3]}>
          <boxGeometry args={[0.42, 0.03, 0.22]} />
          <meshPhysicalMaterial
            color="#FEF08A"
            emissive="#F59E0B"
            emissiveIntensity={0.65}
            metalness={0.65}
            roughness={0.15}
            transparent
            opacity={0.85}
          />
        </mesh>
        {/* Halo Crown */}
        <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.18, 0.018, 8, 24]} />
          <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1.6} />
        </mesh>
        {/* Volumetric Emerald Root-Scanner Light Beam */}
        <mesh position={[0, -0.45, 0]}>
          <coneGeometry args={[0.38, 0.72, 16, 1, true]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={isSweep ? 1.8 : 1.0}
            transparent
            opacity={isSweep ? 0.36 : 0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <HumanoidEngineer
        position={[-0.25, 0.02, 0.92]}
        rotation={[0, 0.15, 0]}
        suitColor="#881337"
        accentColor="#F5C556"
        visorColor="#10B981"
        hairColor="#1E1B4B"
        skinColor="#F3C6A5"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};

/* ============================================================================
 * 9. CONCURRENCY & CHANNELS FOUNDRY — Hazard Blast Gate + Dual Pods + Brass-Flanged Glass Channel
 * ============================================================================ */
export const ConcurrencyFoundrySim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const gateRef = useRef<THREE.Mesh>(null);
  const trainLRef = useRef<THREE.Group>(null);
  const trainRRef = useRef<THREE.Group>(null);
  const pktRefs = useRef<(THREE.Mesh | null)[]>([]);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isRace = cue === 'con-race';
  const isLock = cue === 'con-lock' || actionPulse % 2 === 1;
  const isFull = cue === 'con-channel';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (gateRef.current) {
      const targetY = isLock ? 0.42 : 0.72 + Math.sin(t * 1.8) * 0.16;
      gateRef.current.position.y = THREE.MathUtils.lerp(gateRef.current.position.y, targetY, 0.14);
    }
    if (trainLRef.current && trainRRef.current) {
      const stopDist = isRace ? 0.28 : 0.62;
      trainLRef.current.position.x = -stopDist - Math.abs(Math.sin(t * 1.8)) * 0.42;
      trainRRef.current.position.x = stopDist + Math.abs(Math.cos(t * 1.8)) * 0.42;
    }
    pktRefs.current.forEach((m, i) => {
      if (!m) return;
      m.position.x = isFull ? -0.44 + i * 0.44 : -0.9 + (((t * 0.48 + i * 0.33) % 1) * 1.8);
    });
  });

  const renderPod = (color: string) => (
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
      <capsuleGeometry args={[0.11, 0.28, 8, 16]} />
      <meshPhysicalMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.55}
        metalness={0.55}
        roughness={0.16}
        clearcoat={0.95}
      />
    </mesh>
  );

  return (
    <group position={[0, 0.06, 0]}>
      <group position={[0, 0, -0.54]}>
        <mesh position={[0, 0.14, 0]} receiveShadow>
          <boxGeometry args={[2.3, 0.14, 0.44]} />
          <meshStandardMaterial color="#1E293B" metalness={0.82} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.72, -0.24]} castShadow>
          <boxGeometry args={[0.32, 1.15, 0.1]} />
          <meshStandardMaterial color="#475569" metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.72, 0.24]} castShadow>
          <boxGeometry args={[0.32, 1.15, 0.1]} />
          <meshStandardMaterial color="#475569" metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0, 1.26, 0]}>
          <boxGeometry args={[0.42, 0.16, 0.62]} />
          <meshStandardMaterial color="#334155" metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial
            color={isRace ? '#F43F5E' : isLock ? '#F59E0B' : '#10B981'}
            emissive={isRace ? '#F43F5E' : isLock ? '#F59E0B' : '#10B981'}
            emissiveIntensity={2.1}
          />
        </mesh>
        <mesh ref={gateRef} position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[0.14, 0.62, 0.4]} />
          <meshPhysicalMaterial
            map={tex.hazardStripes}
            color={isRace ? '#FB7185' : '#FDE047'}
            emissive={isRace ? '#F43F5E' : '#D97706'}
            emissiveIntensity={0.45}
            metalness={0.68}
            roughness={0.25}
          />
        </mesh>
        <group ref={trainLRef} position={[-0.75, 0.34, 0]}>
          {renderPod('#22D3EE')}
        </group>
        <group ref={trainRRef} position={[0.75, 0.34, 0]}>
          {renderPod('#A855F7')}
        </group>
      </group>

      <group position={[0, 0.46, 0.45]}>
        {[-0.95, 0, 0.95].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, -0.28, 0]}>
              <boxGeometry args={[0.12, 0.32, 0.36]} />
              <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.29, 0.045, 10, 24]} />
              <meshStandardMaterial map={tex.brushedBrass} metalness={0.92} roughness={0.18} />
            </mesh>
          </group>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.27, 0.27, 2.05, 24, 1, true]} />
          <meshPhysicalMaterial
            color="#7DD3FC"
            transparent
            opacity={0.26}
            roughness={0.05}
            clearcoat={1}
            side={THREE.DoubleSide}
          />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              pktRefs.current[i] = el;
            }}
            position={[-0.44 + i * 0.44, 0, 0]}
          >
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} />
          </mesh>
        ))}
      </group>

      <HumanoidEngineer
        position={[0.85, 0.02, 0.98]}
        rotation={[0, -0.8, 0]}
        suitColor="#9A3412"
        accentColor="#F5C556"
        visorColor="#38BDF8"
        hairColor="#292524"
        skinColor="#E8B894"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};

/* ============================================================================
 * 10. ASP.NET CORE GATEWAY — Security Highway Arches + Swept-Wing HTTP Shuttle + Hangar
 * ============================================================================ */
export const AspNetGatewaySim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const shuttleRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const shortCircuit = cue === 'asp-shortcircuit' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (shuttleRef.current) {
      const u = (t * 0.55) % 1;
      if (shortCircuit) {
        const z =
          u < 0.5
            ? THREE.MathUtils.lerp(-1.12, -0.38, u * 2)
            : THREE.MathUtils.lerp(-0.38, -1.12, (u - 0.5) * 2);
        shuttleRef.current.position.z = z;
      } else {
        shuttleRef.current.position.z = THREE.MathUtils.lerp(-1.15, 1.15, u);
      }
      shuttleRef.current.position.y = 0.56 + Math.sin(t * 3.5) * 0.025;
    }
  });

  const gateColors = ['#14B8A6', '#38BDF8', '#A855F7', '#10B981'];

  return (
    <group position={[0, 0.06, 0]}>
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.15, 0.16, 2.5]} />
        <meshPhysicalMaterial map={tex.deckMetal} color="#94A3B8" metalness={0.78} roughness={0.28} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, 0.23, 0]}>
        <boxGeometry args={[0.08, 0.02, 2.38]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.5} />
      </mesh>

      {[-0.86, -0.28, 0.3, 0.88].map((z, idx) => {
        const blocked = shortCircuit && idx === 1;
        const c = blocked ? '#F43F5E' : gateColors[idx];
        const radius = 0.62 - idx * 0.04;
        return (
          <group key={idx} position={[0, 0.22, z]}>
            <mesh position={[0, 0.38, 0]}>
              <torusGeometry args={[radius + 0.06, 0.048, 10, 28, Math.PI]} />
              <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <torusGeometry args={[radius, 0.032, 10, 28, Math.PI]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={blocked ? 2.3 : 1.35} />
            </mesh>
            {blocked && (
              <mesh position={[0, 0.38, 0]}>
                <circleGeometry args={[radius, 20, 0, Math.PI]} />
                <meshStandardMaterial
                  color="#F43F5E"
                  emissive="#F43F5E"
                  emissiveIntensity={1.7}
                  transparent
                  opacity={0.38}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}

      <group ref={shuttleRef} position={[0, 0.56, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.32, 8, 16]} />
          <meshPhysicalMaterial
            color={shortCircuit ? '#F43F5E' : '#F8FAFC'}
            metalness={0.52}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.48, 0.03, 0.16]} />
          <meshStandardMaterial
            color={shortCircuit ? '#F43F5E' : accent}
            emissive={shortCircuit ? '#F43F5E' : accent}
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      <group position={[0.92, 0.28, -0.15]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.42, 0.85]} />
          <meshPhysicalMaterial map={tex.serverRack} color="#CBD5E1" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[-0.22, 0, 0]}>
          <boxGeometry args={[0.02, 0.24, 0.65]} />
          <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.5} />
        </mesh>
      </group>

      <HumanoidEngineer
        position={[-0.95, 0.02, 0.58]}
        rotation={[0, 1.1, 0]}
        suitColor="#115E59"
        accentColor="#F5C556"
        visorColor="#22D3EE"
        hairColor="#451A03"
        skinColor="#F3C6A5"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};

/* ============================================================================
 * 11. EF CORE DATA VAULT — Armored Bank Vault Door + Textured SQL Server Stack + Operator
 * ============================================================================ */
export const EfCoreVaultSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const wheelRef = useRef<THREE.Group>(null);
  const stackRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const noTrack = cue === 'ef-notracking' || actionPulse % 2 === 1;
  const trackSave = cue === 'ef-track-save';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (wheelRef.current) wheelRef.current.rotation.z = t * 0.9;
    if (stackRef.current) stackRef.current.rotation.y = t * 0.45;
    if (beamRef.current) beamRef.current.scale.x = 0.9 + Math.sin(t * 5) * 0.12;
  });

  return (
    <group position={[0, 0.06, 0]}>
      <group position={[0.72, 0, -0.06]}>
        <mesh position={[0, 0.68, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.66, 1.24, 24]} />
          <meshPhysicalMaterial map={tex.serverRack} color="#93C5FD" metalness={0.8} roughness={0.25} clearcoat={0.5} />
        </mesh>
        <group ref={stackRef} position={[0, 0.68, 0]}>
          {[-0.36, 0, 0.36].map((y, i) => (
            <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.64, 0.032, 10, 32]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.5} />
            </mesh>
          ))}
        </group>
        <group position={[0, 0.68, 0.63]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.44, 0.1, 24]} />
            <meshPhysicalMaterial color="#475569" metalness={0.92} roughness={0.18} clearcoat={0.8} />
          </mesh>
          <group ref={wheelRef} position={[0, 0, 0.08]}>
            <mesh>
              <torusGeometry args={[0.24, 0.032, 10, 24]} />
              <meshStandardMaterial map={tex.brushedBrass} metalness={0.94} roughness={0.16} />
            </mesh>
            {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ang, i) => (
              <mesh key={i} rotation={[0, 0, ang]}>
                <boxGeometry args={[0.46, 0.035, 0.035]} />
                <meshStandardMaterial map={tex.brushedBrass} metalness={0.94} roughness={0.16} />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      <group position={[-0.78, 0, -0.06]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.92, 0.44, 0.86]} />
          <meshPhysicalMaterial map={tex.serverRack} color="#CBD5E1" metalness={0.78} roughness={0.28} />
        </mesh>
        {[-0.22, 0.22].map((x, ix) =>
          [-0.2, 0.2].map((z, iz) => {
            const modified = trackSave && ix === 1 && iz === 0;
            return (
              <mesh key={`${ix}-${iz}`} position={[x, 0.62, z]} castShadow>
                <boxGeometry args={[0.24, 0.24, 0.24]} />
                <meshPhysicalMaterial
                  color={noTrack ? '#10B981' : modified ? '#F59E0B' : '#3B82F6'}
                  emissive={noTrack ? '#10B981' : modified ? '#F59E0B' : '#2563EB'}
                  emissiveIntensity={noTrack ? 0.6 : 1.2}
                  wireframe={noTrack}
                  metalness={0.45}
                  roughness={0.18}
                />
              </mesh>
            );
          })
        )}
      </group>

      <mesh ref={beamRef} position={[-0.02, 0.52, -0.06]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.048, 0.048, 0.68, 12]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.85} />
      </mesh>

      <HumanoidEngineer
        position={[-0.55, 0.02, 0.92]}
        rotation={[0, 0.4, 0]}
        suitColor="#1E3A8A"
        accentColor="#F5C556"
        visorColor="#60A5FA"
        hairColor="#1C1917"
        skinColor="#D69E78"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};

/* ============================================================================
 * 12. ZERO-ALLOC EXPRESS — Maglev Viaduct + Sculpted Nose Bullet Train + AOT Turbine
 * ============================================================================ */
export const ZeroAllocExpressSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const trainRef = useRef<THREE.Group>(null);
  const turbineRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  // Aerodynamic sculpted bullet train nose cone via LatheGeometry
  const noseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.005, 0),
      new THREE.Vector2(0.08, 0.06),
      new THREE.Vector2(0.14, 0.16),
      new THREE.Vector2(0.165, 0.28),
    ];
    return new THREE.LatheGeometry(pts, 16);
  }, []);

  const isBadAlloc = cue === 'za-alloc-bad';
  const isAot = cue === 'za-aot' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (trainRef.current) {
      trainRef.current.position.x = Math.sin(t * (isAot ? 2.4 : 1.55)) * 0.58;
    }
    if (turbineRef.current) {
      turbineRef.current.rotation.z = t * (isAot ? 7.5 : 2.2);
    }
  });

  return (
    <group position={[0, 0.06, 0]}>
      {[-0.95, 0, 0.95].map((x, i) => (
        <mesh key={i} position={[x, 0.2, 0]} castShadow>
          <boxGeometry args={[0.18, 0.38, 0.42]} />
          <meshStandardMaterial color="#334155" metalness={0.84} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.52, 0.1, 0.5]} />
        <meshPhysicalMaterial map={tex.deckMetal} color="#94A3B8" metalness={0.85} roughness={0.22} />
      </mesh>

      {[-1.02, -0.68, -0.34, 0, 0.34, 0.68, 1.02].map((x, idx) => (
        <mesh key={idx} position={[x, 0.51, 0]}>
          <boxGeometry args={[0.26, 0.08, 0.42]} />
          <meshStandardMaterial
            color={isBadAlloc ? '#F43F5E' : '#0F172A'}
            emissive={isBadAlloc ? '#F43F5E' : accent}
            emissiveIntensity={isBadAlloc ? 1.5 : 0.75}
          />
        </mesh>
      ))}

      {/* Aerodynamic Sculpted Span<T> Maglev Bullet Train */}
      <group ref={trainRef} position={[0, 0.72, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.165, 0.165, 0.68, 18]} />
          <meshPhysicalMaterial color="#F8FAFC" metalness={0.55} roughness={0.12} clearcoat={1} />
        </mesh>
        {/* Front & Rear Sculpted Nose Cones */}
        <mesh geometry={noseGeo} position={[0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <meshPhysicalMaterial color="#F8FAFC" metalness={0.55} roughness={0.12} clearcoat={1} />
        </mesh>
        <mesh geometry={noseGeo} position={[-0.62, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <meshPhysicalMaterial color="#F8FAFC" metalness={0.55} roughness={0.12} clearcoat={1} />
        </mesh>
        {/* Dark Reflective Cockpit Windows + Lime Zero-Alloc Stripe */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.64, 0.06, 0.34]} />
          <meshPhysicalMaterial color="#020617" metalness={0.95} roughness={0.05} clearcoat={1} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <boxGeometry args={[0.74, 0.045, 0.34]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.65} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[1.08, 0.34, 0.48]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} wireframe />
        </mesh>
      </group>

      {/* Overhead Native AOT Turbine Accelerator */}
      <group position={[0, 1.48, -0.28]}>
        <mesh>
          <torusGeometry args={[0.38, 0.045, 12, 32]} />
          <meshStandardMaterial
            color={isAot ? '#22D3EE' : '#64748B'}
            emissive={isAot ? '#22D3EE' : accent}
            emissiveIntensity={isAot ? 1.9 : 0.6}
            metalness={0.88}
            roughness={0.18}
          />
        </mesh>
        <group ref={turbineRef}>
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ang, i) => (
            <mesh key={i} rotation={[0, 0, ang]}>
              <boxGeometry args={[0.68, 0.04, 0.03]} />
              <meshStandardMaterial
                color={isAot ? '#22D3EE' : accent}
                emissive={isAot ? '#22D3EE' : accent}
                emissiveIntensity={1.5}
              />
            </mesh>
          ))}
        </group>
      </group>

      <HumanoidEngineer
        position={[0.75, 0.02, 0.9]}
        rotation={[0, -0.7, 0]}
        suitColor="#365314"
        accentColor="#F5C556"
        visorColor="#A3E635"
        hairColor="#78350F"
        skinColor="#F3C6A5"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};
