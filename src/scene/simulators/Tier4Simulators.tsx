import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { GlbAsset } from '../GlbAsset';
import { getProceduralTextures } from '../textures';
import { SimProps } from './Tier1Simulators';

/* ============================================================================
 * 13. RESILIENCE & RATE-LIMITING BASTION — CC0 Keep + Circuit Breaker Dome + Jitter Orbs
 * ============================================================================ */
export const ResilienceBastionSim: React.FC<SimProps> = ({
  cue,
  accent,
  actionPulse = 0,
  paused = false,
}) => {
  const shieldRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const orbRefs = useRef<(THREE.Mesh | null)[]>([]);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isBreakerOpen = cue === 'res-breaker-open' || actionPulse % 2 === 1;
  const isRateLimit = cue === 'res-ratelimit';
  const shieldColor = isBreakerOpen ? '#F43F5E' : isRateLimit ? '#F59E0B' : '#10B981';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (shieldRef.current) {
      const pulse = 1 + Math.sin(t * (isBreakerOpen ? 4.2 : 1.8)) * 0.035;
      shieldRef.current.scale.setScalar(pulse);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * (isBreakerOpen ? 1.8 : 0.7);
    }
    // Staggered Jittered Retry Orbs orbiting cleanly at non-synchronized phases!
    const phases = [0, 2.35, 4.45];
    orbRefs.current.forEach((m, i) => {
      if (!m) return;
      const ang = t * (0.85 + i * 0.14) + phases[i];
      const rad = 1.12 + Math.sin(t * 1.9 + i) * 0.08;
      m.position.set(Math.cos(ang) * rad, 0.72 + Math.sin(t * 2.5 + i * 1.3) * 0.16, Math.sin(ang) * rad);
    });
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Central Real CC0 Sculpted Bastion Fortress Keep */}
      <GlbAsset model="citadel-tower" targetHeight={1.92} position={[0, 0, -0.08]} />

      {/* Translucent Concentric Circuit Breaker Dome (Emerald Closed -> Rose Open) */}
      <mesh ref={shieldRef} position={[0, 0.96, -0.08]}>
        <sphereGeometry args={[0.92, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
        <meshPhysicalMaterial
          color={shieldColor}
          emissive={shieldColor}
          emissiveIntensity={isBreakerOpen ? 1.55 : 0.65}
          transparent
          opacity={isBreakerOpen ? 0.28 : 0.16}
          roughness={0.08}
          clearcoat={1}
          side={THREE.DoubleSide}
          toneMapped={!isBreakerOpen}
        />
      </mesh>

      {/* Selective-Bloom Circuit Breaker Equatorial Halo */}
      <mesh ref={ringRef} position={[0, 0.92, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.98, 0.036, 12, 48]} />
        <meshStandardMaterial
          color={shieldColor}
          emissive={shieldColor}
          emissiveIntensity={1.95}
          toneMapped={false}
        />
      </mesh>

      {/* 3 Staggered Exponential-Backoff + Jitter Retry Orbs */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            orbRefs.current[i] = el;
          }}
        >
          <octahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial
            color={i === 0 ? accent : '#38BDF8'}
            emissive={i === 0 ? accent : '#22D3EE'}
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Foreground Token Bucket Rate-Limiter Pedestal */}
      <group position={[0, 0, 1.05]}>
        <RoundedBox args={[0.88, 0.24, 0.36]} radius={0.04} smoothness={4} position={[0, 0.12, 0]} castShadow>
          <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.3} />
        </RoundedBox>
        {[-0.26, 0, 0.26].map((x, idx) => (
          <mesh key={idx} position={[x, 0.32, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.16, 14]} />
            <meshStandardMaterial
              map={tex.brushedBrass}
              color={isRateLimit && idx === 2 ? '#F43F5E' : '#FEF08A'}
              emissive={isRateLimit && idx === 2 ? '#F43F5E' : '#F59E0B'}
              emissiveIntensity={1.65}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* ============================================================================
 * 14. gRPC & REAL-TIME STREAMING HUB — Twin HTTP/2 Pylons + Bi-Di Fiber Conduit + SignalR Halo
 * ============================================================================ */
export const GrpcStreamingSim: React.FC<SimProps> = ({
  cue,
  accent,
  actionPulse = 0,
  paused = false,
}) => {
  const fwdRefs = useRef<(THREE.Mesh | null)[]>([]);
  const revRefs = useRef<(THREE.Mesh | null)[]>([]);
  const signalRingRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isDeadline = cue === 'grpc-deadline';
  const isSignalR = cue === 'grpc-signalr' || actionPulse % 2 === 1;

  const upperCurve = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, 0.92, 0),
      new THREE.Vector3(0, 1.25, -0.15),
      new THREE.Vector3(0.92, 0.92, 0),
    ]);
    return { curve: c, geo: new THREE.TubeGeometry(c, 28, 0.03, 12, false) };
  }, []);

  const lowerCurve = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.92, 0.62, 0),
      new THREE.Vector3(0, 0.44, 0.18),
      new THREE.Vector3(-0.92, 0.62, 0),
    ]);
    return { curve: c, geo: new THREE.TubeGeometry(c, 28, 0.03, 12, false) };
  }, []);

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    fwdRefs.current.forEach((m, i) => {
      if (!m) return;
      const u = (t * 0.65 + i * 0.33) % 1;
      m.position.copy(upperCurve.curve.getPoint(u));
    });
    revRefs.current.forEach((m, i) => {
      if (!m) return;
      const u = (t * 0.65 + i * 0.33 + 0.16) % 1;
      m.position.copy(lowerCurve.curve.getPoint(u));
    });
    if (signalRingRef.current) {
      const s = 1 + Math.sin(t * (isSignalR ? 3.8 : 1.6)) * 0.12;
      signalRingRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Twin Opposing Beveled HTTP/2 Service Monoliths */}
      {[-0.96, 0.96].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <RoundedBox args={[0.56, 1.24, 0.56]} radius={0.06} smoothness={4} position={[0, 0.62, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={tex.serverRack}
              color={idx === 0 ? '#7DD3FC' : '#C4B5FD'}
              metalness={0.45}
              roughness={0.26}
              clearcoat={0.65}
            />
          </RoundedBox>
          <mesh position={[0, 1.32, 0]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color={isDeadline ? '#F43F5E' : idx === 0 ? accent : '#C084FC'}
              emissive={isDeadline ? '#F43F5E' : idx === 0 ? accent : '#A855F7'}
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Bi-Directional HTTP/2 Fiber-Optic Conduit Lanes */}
      <mesh geometry={upperCurve.geo}>
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.55} toneMapped={false} />
      </mesh>
      <mesh geometry={lowerCurve.geo}>
        <meshStandardMaterial color="#C084FC" emissive="#A855F7" emissiveIntensity={1.55} toneMapped={false} />
      </mesh>

      {/* Binary Protobuf Packets Flying Both Directions */}
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <mesh
            ref={(el) => {
              fwdRefs.current[i] = el;
            }}
          >
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={2.1} toneMapped={false} />
          </mesh>
          <mesh
            ref={(el) => {
              revRefs.current[i] = el;
            }}
          >
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={2.1} toneMapped={false} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Overhead SignalR Multi-Pod Broadcast Halo */}
      <mesh ref={signalRingRef} position={[0, 1.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.032, 12, 48]} />
        <meshStandardMaterial
          color={isSignalR ? '#34D399' : '#38BDF8'}
          emissive={isSignalR ? '#10B981' : '#06B6D4'}
          emissiveIntensity={isSignalR ? 2.2 : 1.5}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 15. MICROSERVICES & EVENT MESH — 3 Service Nodes + CC0 Outbox Chest + HybridCache Shield
 * ============================================================================ */
export const MicroservicesMeshSim: React.FC<SimProps> = ({
  cue,
  accent,
  actionPulse = 0,
  paused = false,
}) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  const cacheHaloRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isDualWrite = cue === 'ms-dualwrite';
  const isCache = cue === 'ms-hybridcache' || actionPulse % 2 === 1;

  const nodes: { pos: [number, number, number]; color: string }[] = [
    { pos: [-0.98, 0, 0.56], color: '#38BDF8' },
    { pos: [0.98, 0, 0.56], color: '#34D399' },
    { pos: [0, 0, -0.98], color: '#F59E0B' },
  ];

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const ang = t * 1.1;
      pulseRef.current.position.set(Math.cos(ang) * 0.95, 0.72 + Math.sin(t * 3) * 0.08, Math.sin(ang) * 0.95);
    }
    if (cacheHaloRef.current) {
      cacheHaloRef.current.rotation.y = t * 0.9;
      cacheHaloRef.current.rotation.x = Math.sin(t * 0.7) * 0.25;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Central Atomic SQL + Transactional Outbox Altar with Real CC0 Treasure Chest */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.62, 0.4, 8]} />
          <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.28} clearcoat={0.5} />
        </mesh>
        <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.54, 0.032, 10, 32]} />
          <meshStandardMaterial
            color={isDualWrite ? '#F43F5E' : accent}
            emissive={isDualWrite ? '#F43F5E' : accent}
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
        <GlbAsset model="vault-chest" targetHeight={0.56} position={[0, 0.42, 0]} />
      </group>

      {/* HybridCache L1+L2 Translucent Stampede Shield */}
      <mesh ref={cacheHaloRef} position={[0, 0.85, 0]}>
        <torusGeometry args={[0.78, 0.03, 12, 42]} />
        <meshStandardMaterial
          color={isCache ? '#34D399' : '#E879F9'}
          emissive={isCache ? '#10B981' : '#D946EF'}
          emissiveIntensity={isCache ? 2.2 : 1.55}
          toneMapped={false}
        />
      </mesh>

      {/* 3 Interconnected Microservice Hexagon Nodes (Order / Payment / Inventory) */}
      {nodes.map((n, i) => (
        <group key={i} position={n.pos}>
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.36, 0.68, 6]} />
            <meshPhysicalMaterial map={tex.serverRack} color="#CBD5E1" metalness={0.45} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.84, 0]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color={n.color} emissive={n.color} emissiveIntensity={1.9} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Orbiting Event-Driven Saga Relay Spark */}
      <mesh ref={pulseRef} position={[0.95, 0.72, 0]}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial
          color={isDualWrite ? '#F43F5E' : '#FEF08A'}
          emissive={isDualWrite ? '#F43F5E' : '#F59E0B'}
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 16. OBSERVABILITY & ASPIRE OBSERVATORY — CC0 Temple + Golden OTel Astrolabe + 3D Trace Waterfall
 * ============================================================================ */
export const ObservabilityAspireSim: React.FC<SimProps> = ({
  cue,
  accent,
  actionPulse = 0,
  paused = false,
}) => {
  const astrolabeRef = useRef<THREE.Group>(null);
  const spanRefs = useRef<(THREE.Mesh | null)[]>([]);

  const isTrace = cue === 'obs-trace' || actionPulse % 2 === 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (astrolabeRef.current) {
      astrolabeRef.current.rotation.y = t * 0.65;
      astrolabeRef.current.position.y = 1.68 + Math.sin(t * 2.0) * 0.05;
    }
    spanRefs.current.forEach((m, i) => {
      if (!m) return;
      const pulse = isTrace ? 1 + Math.sin(t * 4.2 - i * 0.9) * 0.14 : 1;
      m.scale.x = pulse;
    });
  });

  const spans = [
    { x: -0.25, y: 1.12, w: 1.15, color: '#38BDF8' },
    { x: -0.05, y: 0.88, w: 0.82, color: '#C084FC' },
    { x: 0.15, y: 0.64, w: 0.54, color: '#34D399' },
    { x: 0.32, y: 0.4, w: 0.36, color: '#FACC15' },
  ];

  return (
    <group position={[0, 0.05, 0]}>
      {/* Left Real CC0 Sculpted Observatory Temple (.NET Aspire AppHost Core) */}
      <GlbAsset
        model="clr-temple"
        targetHeight={1.42}
        position={[-0.78, 0, -0.12]}
        rotation={[0, 0.35, 0]}
      />

      {/* Overhead Golden OpenTelemetry Trace Astrolabe */}
      <group ref={astrolabeRef} position={[-0.78, 1.68, -0.12]}>
        <mesh>
          <torusGeometry args={[0.42, 0.028, 12, 36]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.9} toneMapped={false} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.022, 10, 32]} />
          <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={1.85} toneMapped={false} />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={2.1} toneMapped={false} />
        </mesh>
      </group>

      {/* Right: Floating 3D Distributed Trace Span Waterfall (Gateway -> Order -> gRPC -> SQL) */}
      <group position={[0.68, 0, 0.15]}>
        <RoundedBox args={[1.38, 0.16, 0.54]} radius={0.04} smoothness={4} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#312A56" metalness={0.35} roughness={0.28} />
        </RoundedBox>
        {spans.map((sp, i) => (
          <mesh
            key={i}
            ref={(el) => {
              spanRefs.current[i] = el;
            }}
            position={[sp.x * 0.55, sp.y, 0]}
            castShadow
          >
            <boxGeometry args={[sp.w, 0.11, 0.16]} />
            <meshStandardMaterial
              color={sp.color}
              emissive={sp.color}
              emissiveIntensity={1.7}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
