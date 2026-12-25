import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { GlbAsset } from '../GlbAsset';
import { getProceduralTextures } from '../textures';
import { SimProps } from './Tier1Simulators';

/* ============================================================================
 * 8. CLR STACK & GC ISLAND — Real CC0 Classical Temple + Gen 0/1/2 Crystal Terraces + GC Halo Sentinel
 * ============================================================================ */
export const ClrGcIslandSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const sentinelRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const deadNodeRef = useRef<THREE.Mesh>(null);
  const gen1NodeRef = useRef<THREE.Mesh>(null);

  const isLoh = cue === 'gc-loh';
  const isSweep = cue === 'gc-sweep' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (sentinelRef.current) {
      const goalX = isSweep ? 0.05 : isLoh ? 0.92 : 0.35 + Math.sin(t * 0.9) * 0.55;
      const goalY = isSweep ? 1.56 + Math.sin(t * 3.0) * 0.04 : 1.72 + Math.sin(t * 2.2) * 0.06;
      sentinelRef.current.position.x = THREE.MathUtils.lerp(sentinelRef.current.position.x, goalX, 0.085);
      sentinelRef.current.position.y = THREE.MathUtils.lerp(sentinelRef.current.position.y, goalY, 0.085);
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 1.4;
    }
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
    <group position={[0, 0.05, 0]}>
      {/* Left Real Sculpted CC0 Classical Temple (CLR Call Stack Sanctuary) */}
      <GlbAsset
        model="clr-temple"
        targetHeight={1.45}
        position={[-0.78, 0, -0.15]}
        rotation={[0, 0.45, 0]}
      />

      {/* Gen 0 Beveled Crystal Terrace */}
      <group position={[0.05, 0, 0.25]}>
        <RoundedBox args={[0.48, 0.34, 0.62]} radius={0.05} smoothness={4} position={[0, 0.17, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#1E3A3A" metalness={0.3} roughness={0.28} clearcoat={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[0.42, 0.024, 0.56]} />
          <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        <mesh ref={deadNodeRef} position={[0, 0.56, 0]} castShadow>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color={isSweep ? '#64748B' : accent}
            emissive={isSweep ? '#334155' : accent}
            emissiveIntensity={isSweep ? 0.2 : 1.7}
            toneMapped={isSweep}
          />
        </mesh>
      </group>

      {/* Gen 1 Beveled Crystal Terrace */}
      <group position={[0.62, 0, 0.05]}>
        <RoundedBox args={[0.44, 0.62, 0.58]} radius={0.05} smoothness={4} position={[0, 0.31, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#312352" metalness={0.3} roughness={0.28} clearcoat={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.63, 0]}>
          <boxGeometry args={[0.38, 0.024, 0.52]} />
          <meshStandardMaterial color="#C084FC" emissive="#A855F7" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        <mesh ref={gen1NodeRef} position={[0, 0.84, 0]}>
          <octahedronGeometry args={[0.15, 0]} />
          <meshStandardMaterial color="#E9D5FF" emissive="#A855F7" emissiveIntensity={1.75} toneMapped={false} />
        </mesh>
      </group>

      {/* Gen 2 + LOH Heavy Monolith */}
      <group position={[1.1, 0, -0.25]}>
        <RoundedBox args={[0.48, 0.92, 0.58]} radius={0.05} smoothness={4} position={[0, 0.46, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color={isLoh ? '#4C1D2D' : '#3E2D1E'} metalness={0.35} roughness={0.28} clearcoat={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.94, 0]}>
          <boxGeometry args={[0.42, 0.03, 0.52]} />
          <meshStandardMaterial
            color={isLoh ? '#F43F5E' : '#F59E0B'}
            emissive={isLoh ? '#F43F5E' : '#F59E0B'}
            emissiveIntensity={isLoh ? 2.2 : 1.5}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <dodecahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial
            color={isLoh ? '#FB7185' : '#FEF08A'}
            emissive={isLoh ? '#F43F5E' : '#F59E0B'}
            emissiveIntensity={1.75}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Sculptural Golden Astrolabe GC Sentinel + Volumetric Emerald Root-Scanner Beam */}
      <group ref={sentinelRef} position={[0.35, 1.72, 0.1]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={1.9} toneMapped={false} />
        </mesh>
        <mesh ref={haloRef} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
          <torusGeometry args={[0.36, 0.028, 10, 36]} />
          <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.65} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <coneGeometry args={[0.36, 0.72, 20, 1, true]} />
          <meshStandardMaterial
            color="#34D399"
            emissive="#10B981"
            emissiveIntensity={isSweep ? 1.9 : 1.3}
            transparent
            opacity={isSweep ? 0.34 : 0.2}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 9. CONCURRENCY & CHANNELS FOUNDRY — Sculpted Lock Pylons + Energy Barrier + Glass Channel<T>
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
      const targetY = isLock ? 0.5 : 0.86 + Math.sin(t * 1.8) * 0.14;
      gateRef.current.position.y = THREE.MathUtils.lerp(gateRef.current.position.y, targetY, 0.14);
    }
    if (trainLRef.current && trainRRef.current) {
      const stopDist = isRace ? 0.28 : 0.64;
      trainLRef.current.position.x = -stopDist - Math.abs(Math.sin(t * 1.7)) * 0.42;
      trainRRef.current.position.x = stopDist + Math.abs(Math.cos(t * 1.7)) * 0.42;
    }
    pktRefs.current.forEach((m, i) => {
      if (!m) return;
      m.position.x = isFull ? -0.48 + i * 0.48 : -0.94 + (((t * 0.46 + i * 0.33) % 1) * 1.88);
    });
  });

  const renderThreadPod = (color: string) => (
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
      <capsuleGeometry args={[0.11, 0.26, 10, 18]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.55} toneMapped={false} />
    </mesh>
  );

  return (
    <group position={[0, 0.05, 0]}>
      {/* Back: Beveled SemaphoreSlim / Lock Sanctuary Pylons & Energy Barrier */}
      <group position={[0, 0, -0.52]}>
        <RoundedBox args={[2.32, 0.14, 0.46]} radius={0.04} smoothness={4} position={[0, 0.08, 0]} receiveShadow>
          <meshPhysicalMaterial color="#2D2652" metalness={0.35} roughness={0.3} />
        </RoundedBox>
        {[-0.28, 0.28].map((z, i) => (
          <RoundedBox key={i} args={[0.26, 1.24, 0.12]} radius={0.04} smoothness={4} position={[0, 0.68, z]} castShadow>
            <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.28} clearcoat={0.45} />
          </RoundedBox>
        ))}
        <RoundedBox args={[0.38, 0.14, 0.7]} radius={0.04} smoothness={4} position={[0, 1.32, 0]} castShadow>
          <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.88} roughness={0.2} />
        </RoundedBox>

        {/* Status Crystal Beacon */}
        <mesh position={[0, 1.54, 0]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial
            color={isRace ? '#F43F5E' : isLock ? '#F59E0B' : '#10B981'}
            emissive={isRace ? '#F43F5E' : isLock ? '#F59E0B' : '#10B981'}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>

        {/* Sliding Energy Lock Gate */}
        <mesh ref={gateRef} position={[0, 0.6, 0]}>
          <boxGeometry args={[0.08, 0.7, 0.48]} />
          <meshStandardMaterial
            color={isRace ? '#FB7185' : '#FDE047'}
            emissive={isRace ? '#F43F5E' : '#F59E0B'}
            emissiveIntensity={1.65}
            transparent
            opacity={0.78}
            toneMapped={false}
          />
        </mesh>

        <group ref={trainLRef} position={[-0.78, 0.34, 0]}>
          {renderThreadPod('#38BDF8')}
        </group>
        <group ref={trainRRef} position={[0.78, 0.34, 0]}>
          {renderThreadPod('#C084FC')}
        </group>
      </group>

      {/* Front: Brass-Collared Crystal Glass Bounded Channel<T> Tube */}
      <group position={[0, 0.46, 0.52]}>
        {[-0.96, 0, 0.96].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <RoundedBox args={[0.14, 0.32, 0.36]} radius={0.03} smoothness={4} position={[0, -0.28, 0]} castShadow>
              <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.3} />
            </RoundedBox>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.3, 0.042, 12, 32]} />
              <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.27, 0.27, 2.1, 28, 1, true]} />
          <meshPhysicalMaterial
            color="#BAE6FD"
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
            position={[-0.48 + i * 0.48, 0, 0]}
          >
            <sphereGeometry args={[0.14, 18, 18]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.9} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* ============================================================================
 * 10. ASP.NET CORE GATEWAY — 4 Sweeping Gold & Bloom Middleware Arches + Crystal HTTP Dart
 * ============================================================================ */
export const AspNetGatewaySim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const shuttleRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const shortCircuit = cue === 'asp-shortcircuit' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (shuttleRef.current) {
      const u = (t * 0.52) % 1;
      if (shortCircuit) {
        const z =
          u < 0.5
            ? THREE.MathUtils.lerp(-1.12, -0.35, u * 2)
            : THREE.MathUtils.lerp(-0.35, -1.12, (u - 0.5) * 2);
        shuttleRef.current.position.z = z;
      } else {
        shuttleRef.current.position.z = THREE.MathUtils.lerp(-1.15, 1.15, u);
      }
      shuttleRef.current.position.y = 0.58 + Math.sin(t * 3.2) * 0.03;
    }
  });

  const gateColors = ['#2DD4BF', '#38BDF8', '#C084FC', '#34D399'];

  return (
    <group position={[0, 0.05, 0]}>
      {/* Sculpted Celestial Causeway */}
      <RoundedBox args={[1.18, 0.16, 2.52]} radius={0.04} smoothness={4} position={[0, 0.1, 0]} receiveShadow castShadow>
        <meshPhysicalMaterial color="#312A56" metalness={0.32} roughness={0.28} clearcoat={0.45} />
      </RoundedBox>
      <mesh position={[0, 0.19, 0]}>
        <boxGeometry args={[0.09, 0.02, 2.38]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.7} toneMapped={false} />
      </mesh>

      {/* 4 Sweeping Golden & Selective-Bloom Middleware Portal Arches */}
      {[-0.86, -0.28, 0.3, 0.88].map((z, idx) => {
        const blocked = shortCircuit && idx === 1;
        const c = blocked ? '#F43F5E' : gateColors[idx];
        const radius = 0.66 - idx * 0.045;
        return (
          <group key={idx} position={[0, 0.18, z]}>
            <mesh position={[0, 0.36, 0]}>
              <torusGeometry args={[radius + 0.06, 0.045, 12, 36, Math.PI]} />
              <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.36, 0]}>
              <torusGeometry args={[radius, 0.03, 12, 36, Math.PI]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={blocked ? 2.4 : 1.7} toneMapped={false} />
            </mesh>
            {blocked && (
              <mesh position={[0, 0.36, 0]}>
                <circleGeometry args={[radius, 24, 0, Math.PI]} />
                <meshStandardMaterial
                  color="#F43F5E"
                  emissive="#F43F5E"
                  emissiveIntensity={1.9}
                  transparent
                  opacity={0.35}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Sleek Crystal HTTP Request Dart */}
      <group ref={shuttleRef} position={[0, 0.58, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.14, 0.44, 6]} />
          <meshStandardMaterial
            color={shortCircuit ? '#FB7185' : '#FEF08A'}
            emissive={shortCircuit ? '#F43F5E' : '#38BDF8'}
            emissiveIntensity={1.85}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 11. EF CORE DATA VAULT — Real CC0 Fortress Vault Gate & Treasure Chest + Change Tracker
 * ============================================================================ */
export const EfCoreVaultSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const ringsRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const noTrack = cue === 'ef-notracking' || actionPulse % 2 === 1;
  const trackSave = cue === 'ef-track-save';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (ringsRef.current) ringsRef.current.rotation.y = t * 0.42;
    if (beamRef.current) beamRef.current.scale.x = 0.92 + Math.sin(t * 4.5) * 0.1;
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Right: Sculpted SQL Vault Monolith + Real CC0 Fortress Gate & Treasure Chest */}
      <group position={[0.7, 0, -0.1]}>
        <mesh position={[0, 0.66, -0.1]} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.64, 1.3, 20]} />
          <meshPhysicalMaterial map={tex.serverRack} color="#93C5FD" metalness={0.5} roughness={0.28} clearcoat={0.5} />
        </mesh>
        <group ref={ringsRef} position={[0, 0.66, -0.1]}>
          {[-0.36, 0, 0.36].map((y, i) => (
            <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.62, 0.028, 10, 36]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.7} toneMapped={false} />
            </mesh>
          ))}
        </group>

        {/* Real CC0 Armored Vault Gate mounted cleanly in front */}
        <GlbAsset model="vault-gate" targetHeight={1.04} position={[0, 0, 0.56]} rotation={[0, Math.PI / 2, 0]} />
        {/* Real CC0 Treasure Chest crowning the SQL Vault */}
        <GlbAsset model="vault-chest" targetHeight={0.46} position={[0, 1.31, -0.1]} rotation={[0, -0.3, 0]} />
      </group>

      {/* Left: Beveled EF Change-Tracker Entity Pedestal */}
      <group position={[-0.78, 0, 0.05]}>
        <RoundedBox args={[0.92, 0.38, 0.86]} radius={0.05} smoothness={4} position={[0, 0.2, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#312A56" metalness={0.32} roughness={0.28} clearcoat={0.45} />
        </RoundedBox>
        {[-0.22, 0.22].map((x, ix) =>
          [-0.2, 0.2].map((z, iz) => {
            const modified = trackSave && ix === 1 && iz === 0;
            return (
              <mesh key={`${ix}-${iz}`} position={[x, 0.56, z]} castShadow>
                <octahedronGeometry args={[0.15, 0]} />
                <meshStandardMaterial
                  color={noTrack ? '#34D399' : modified ? '#FBBF24' : '#60A5FA'}
                  emissive={noTrack ? '#10B981' : modified ? '#F59E0B' : '#3B82F6'}
                  emissiveIntensity={noTrack ? 1.5 : 1.75}
                  wireframe={noTrack}
                  toneMapped={false}
                />
              </mesh>
            );
          })
        )}
      </group>

      {/* Glowing Cyan LINQ-to-SQL Query Beam */}
      <mesh ref={beamRef} position={[-0.06, 0.5, -0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.68, 12]} />
        <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={2.0} toneMapped={false} />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 12. ZERO-ALLOC EXPRESS — Real Sculpted CC0 Electric Bullet Train on Golden Maglev Viaduct
 * ============================================================================ */
export const ZeroAllocExpressSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const trainRef = useRef<THREE.Group>(null);
  const turbineRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isBadAlloc = cue === 'za-alloc-bad';
  const isAot = cue === 'za-aot' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (trainRef.current) {
      trainRef.current.position.x = Math.sin(t * (isAot ? 2.1 : 1.35)) * 0.48;
    }
    if (turbineRef.current) {
      turbineRef.current.rotation.z = t * (isAot ? 6.0 : 2.0);
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Elevated Beveled Contiguous-Memory Viaduct */}
      {[-0.95, 0, 0.95].map((x, i) => (
        <RoundedBox key={i} args={[0.2, 0.36, 0.44]} radius={0.03} smoothness={4} position={[x, 0.18, 0]} castShadow>
          <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.3} />
        </RoundedBox>
      ))}
      <RoundedBox args={[2.62, 0.12, 0.58]} radius={0.04} smoothness={4} position={[0, 0.38, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={tex.brushedBrass} color="#FDE68A" metalness={0.85} roughness={0.24} />
      </RoundedBox>

      {/* Luminous Contiguous Memory Buffer Sleepers */}
      {[-1.02, -0.68, -0.34, 0, 0.34, 0.68, 1.02].map((x, idx) => (
        <mesh key={idx} position={[x, 0.46, 0]}>
          <boxGeometry args={[0.24, 0.04, 0.44]} />
          <meshStandardMaterial
            color={isBadAlloc ? '#F43F5E' : accent}
            emissive={isBadAlloc ? '#F43F5E' : accent}
            emissiveIntensity={isBadAlloc ? 2.0 : 1.45}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Real Sculpted CC0 Electric Bullet Train (Zero-Alloc Span<T> Slice) */}
      <group ref={trainRef} position={[0, 0.5, 0]}>
        <GlbAsset
          model="express-bullet"
          targetHeight={1.25}
          fitMode="max"
          rotation={[0, Math.PI / 2, 0]}
        />
        {/* Luminous Span<T> Zero-Alloc Slice Frame */}
        <mesh position={[0, 0.34, 0]}>
          <boxGeometry args={[1.38, 0.72, 0.62]} />
          <meshStandardMaterial
            color={isBadAlloc ? '#F43F5E' : accent}
            emissive={isBadAlloc ? '#F43F5E' : accent}
            emissiveIntensity={1.6}
            wireframe
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Overhead Native AOT Halo Accelerator Ring */}
      <group position={[0, 1.66, -0.28]}>
        <mesh>
          <torusGeometry args={[0.38, 0.036, 12, 36]} />
          <meshStandardMaterial
            color={isAot ? '#38BDF8' : '#FDE68A'}
            emissive={isAot ? '#22D3EE' : accent}
            emissiveIntensity={isAot ? 2.1 : 1.4}
            toneMapped={false}
          />
        </mesh>
        <group ref={turbineRef}>
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ang, i) => (
            <mesh key={i} rotation={[0, 0, ang]}>
              <boxGeometry args={[0.66, 0.032, 0.028]} />
              <meshStandardMaterial
                color={isAot ? '#38BDF8' : accent}
                emissive={isAot ? '#22D3EE' : accent}
                emissiveIntensity={1.75}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
