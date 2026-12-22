import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HumanoidEngineer } from '../RealisticAvatar';
import { getProceduralTextures } from '../textures';

export interface SimProps {
  cue: string;
  accent: string;
  active: boolean;
  actionPulse?: number;
  paused?: boolean;
}

/* ============================================================================
 * 1. TYPE FOUNDRY — Articulated Robotic Forge Arm + Stack Press + Glass Heap Core + Forge Operator
 * ============================================================================ */
export const TypeFoundrySim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const pistonRef = useRef<THREE.Group>(null);
  const armBaseRef = useRef<THREE.Group>(null);
  const forearmRef = useRef<THREE.Group>(null);
  const heapCoreRef = useRef<THREE.Group>(null);
  const copyIngotRef = useRef<THREE.Mesh>(null);
  const boxingDroneRef = useRef<THREE.Group>(null);

  const tex = useMemo(() => getProceduralTextures(), []);

  // Curved fiber-optic conduit geometry connecting Stack Forge to Heap Core
  const conduitGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.4, 0.45, -0.15),
      new THREE.Vector3(0, 0.92, -0.25),
      new THREE.Vector3(0.5, 0.72, -0.1),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.032, 10, false);
  }, []);

  const isStackStep = cue === 'stack-value' || cue === 'stack-copy' || cue === 'idle';
  const isCopy = cue === 'stack-copy' || cue === 'boxing' || cue === 'record-clone';
  const isBoxing = cue === 'boxing' || actionPulse % 2 === 1;
  const isRecord = cue === 'record-clone';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (pistonRef.current) {
      // Only stamp decisively during Stack steps; rest raised during Heap/Boxing/Record steps
      const targetY = isStackStep ? 1.48 - Math.pow(Math.abs(Math.sin(t * 2.2)), 2) * 0.24 : 1.52;
      pistonRef.current.position.y = THREE.MathUtils.lerp(pistonRef.current.position.y, targetY, 0.14);
    }
    if (copyIngotRef.current) {
      const targetScale = isCopy ? 1 : 0.001;
      const s = THREE.MathUtils.lerp(copyIngotRef.current.scale.x, targetScale, 0.14);
      copyIngotRef.current.scale.setScalar(s);
      copyIngotRef.current.visible = s > 0.02;
    }
    if (armBaseRef.current && forearmRef.current) {
      armBaseRef.current.rotation.y = Math.sin(t * 1.1) * 0.42;
      forearmRef.current.rotation.z = -0.35 + Math.sin(t * 2.2) * 0.22;
    }
    if (heapCoreRef.current) {
      heapCoreRef.current.position.y = 1.02 + Math.sin(t * 1.8) * 0.08;
      heapCoreRef.current.rotation.y = t * 0.65;
    }
    if (boxingDroneRef.current) {
      const targetScale = isBoxing || isRecord ? 1 : 0.001;
      const s = THREE.MathUtils.lerp(boxingDroneRef.current.scale.x, targetScale, 0.14);
      boxingDroneRef.current.scale.setScalar(s);
      boxingDroneRef.current.visible = s > 0.02;
      if (s > 0.02) {
        const p = (t * 0.55) % 1;
        // Directional arc from Stack (-0.65) -> Heap (+0.82)
        boxingDroneRef.current.position.x = THREE.MathUtils.lerp(-0.65, 0.82, p);
        boxingDroneRef.current.position.y = 1.1 + Math.sin(p * Math.PI) * 0.52;
        boxingDroneRef.current.rotation.y = t * 2;
      }
    }
  });

  return (
    <group position={[0, 0.06, 0]}>
      {/* === LEFT: HYDRAULIC STACK STAMPING FORGE === */}
      <group position={[-0.78, 0, -0.1]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.28, 0.82]} />
          <meshPhysicalMaterial
            map={tex.hazardStripes}
            color="#CBD5E1"
            metalness={0.65}
            roughness={0.35}
          />
        </mesh>
        {[-0.36, 0.36].map((x, i) => (
          <group key={i} position={[x, 0.85, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.06, 0.075, 1.38, 14]} />
              <meshStandardMaterial color="#64748B" metalness={0.92} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.088, 0.088, 0.14, 14]} />
              <meshStandardMaterial map={tex.brushedBrass} metalness={0.88} roughness={0.22} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.56, 0]} castShadow>
          <boxGeometry args={[0.96, 0.18, 0.36]} />
          <meshPhysicalMaterial color="#1E293B" metalness={0.82} roughness={0.25} />
        </mesh>
        <group ref={pistonRef} position={[0, 1.4, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.36, 16]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.12} />
          </mesh>
          <mesh position={[0, -0.38, 0]}>
            <boxGeometry args={[0.42, 0.08, 0.42]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.3} />
          </mesh>
        </group>

        {/* Value-Type Ingots */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.46, 0.24, 0.46]} />
          <meshPhysicalMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.5}
            metalness={0.65}
            roughness={0.16}
            clearcoat={0.9}
          />
        </mesh>
        <mesh ref={copyIngotRef} position={[0, 0.72, 0]} castShadow scale={0.001} visible={false}>
          <boxGeometry args={[0.42, 0.22, 0.42]} />
          <meshPhysicalMaterial
            color="#38BDF8"
            emissive="#0EA5E9"
            emissiveIntensity={0.75}
            metalness={0.6}
            roughness={0.15}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* === CENTER: MULTI-JOINTED ROBOTIC WELDER ARM & CURVED FIBER CONDUIT === */}
      <mesh geometry={conduitGeo}>
        <meshStandardMaterial
          color={isBoxing ? '#F43F5E' : isRecord ? '#10B981' : '#A855F7'}
          emissive={isBoxing ? '#F43F5E' : isRecord ? '#10B981' : '#A855F7'}
          emissiveIntensity={1.5}
        />
      </mesh>
      <group ref={armBaseRef} position={[0.02, 0.12, 0.56]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.22, 0.22, 14]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.28, 0]} rotation={[0, 0, 0.25]} castShadow>
          <boxGeometry args={[0.09, 0.42, 0.09]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.7} roughness={0.28} />
        </mesh>
        <group ref={forearmRef} position={[-0.08, 0.46, 0]}>
          <mesh position={[-0.18, 0.08, 0]} rotation={[0, 0, Math.PI / 2 - 0.35]} castShadow>
            <boxGeometry args={[0.07, 0.38, 0.07]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[-0.36, 0.16, 0]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.0} />
          </mesh>
        </group>
      </group>

      {/* === RIGHT: GLASS-ENCASED MANAGED HEAP CONTAINMENT CORE === */}
      <group position={[0.84, 0, -0.08]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.46, 0.56, 0.32, 18]} />
          <meshPhysicalMaterial map={tex.serverRack} color="#CBD5E1" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.035, 10, 28]} />
          <meshStandardMaterial
            color={isRecord ? '#10B981' : '#A855F7'}
            emissive={isRecord ? '#10B981' : '#A855F7'}
            emissiveIntensity={1.5}
          />
        </mesh>
        <mesh position={[0, 0.96, 0]}>
          <cylinderGeometry args={[0.44, 0.44, 1.15, 24, 1, true]} />
          <meshPhysicalMaterial
            color="#C4B5FD"
            transparent
            opacity={0.24}
            roughness={0.06}
            clearcoat={1}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 1.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.44, 0.04, 10, 28]} />
          <meshStandardMaterial color="#64748B" metalness={0.92} roughness={0.2} />
        </mesh>

        <group ref={heapCoreRef} position={[0, 1.02, 0]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.28, 0]} />
            <meshPhysicalMaterial
              color={isRecord ? '#10B981' : '#8B5CF6'}
              emissive={isRecord ? '#10B981' : '#7C3AED'}
              emissiveIntensity={0.9}
              metalness={0.5}
              roughness={0.14}
              clearcoat={1}
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[0.37, 0.022, 8, 28]} />
            <meshStandardMaterial color="#E9D5FF" emissive="#A855F7" emissiveIntensity={1.4} />
          </mesh>
        </group>
      </group>

      {/* Miniature Animated Royal Forge Master */}
      <HumanoidEngineer
        position={[-0.78, 0.02, 0.92]}
        rotation={[0, 0.5, 0]}
        suitColor="#1E3A5F"
        accentColor="#F5C556"
        visorColor="#38BDF8"
        hairColor="#7C2D12"
        skinColor="#EAC09E"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />

      {/* Boxing Transfer Pod (spring scale-in) */}
      <group ref={boxingDroneRef} position={[0, 1.45, 0.35]} scale={0.001} visible={false}>
        <mesh>
          <boxGeometry args={[0.26, 0.26, 0.26]} />
          <meshPhysicalMaterial
            color={isBoxing ? '#F43F5E' : '#10B981'}
            emissive={isBoxing ? '#F43F5E' : '#10B981'}
            emissiveIntensity={1.2}
            transparent
            opacity={0.78}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[0.32, 0.32, 0.32]} />
          <meshStandardMaterial color="#FFFFFF" wireframe />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 2. OOP CITADEL — Illuminated Glass-Facade Twin Fortress Towers + Portal Arch + Architect NPC
 * ============================================================================ */
export const OopCitadelSim: React.FC<SimProps> = ({ cue, accent, actionPulse = 0, paused = false }) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  const prismRef = useRef<THREE.Group>(null);
  const shieldRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const isSealed = cue === 'sealed-boost' || actionPulse % 2 === 1;
  const isPrism = cue === 'pattern-prism';

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const targetX = Math.sin(t * 2.1) > 0 ? 0.82 : -0.82;
      pulseRef.current.position.x = THREE.MathUtils.lerp(pulseRef.current.position.x, targetX, 0.08);
      pulseRef.current.position.y = 1.05 + Math.abs(Math.cos(t * 2.1)) * 0.42;
    }
    if (prismRef.current) {
      prismRef.current.rotation.y = t * 1.1;
      prismRef.current.position.y = 0.65 + Math.sin(t * 2.2) * 0.05;
      const targetS = isPrism ? 1.38 : 0.92;
      const nextS = THREE.MathUtils.lerp(prismRef.current.scale.x, targetS, 0.12);
      prismRef.current.scale.setScalar(nextS);
    }
    if (shieldRef.current) {
      shieldRef.current.rotation.y = -t * 0.85;
      const targetS = isSealed ? 1 : 0.001;
      const nextS = THREE.MathUtils.lerp(shieldRef.current.scale.x, targetS, 0.14);
      shieldRef.current.scale.setScalar(nextS);
      shieldRef.current.visible = nextS > 0.02;
    }
  });

  const renderTower = (x: number, color: string, emissive: string, showShield: boolean) => (
    <group position={[x, 0, -0.1]}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.44, 0.32, 8]} />
        <meshPhysicalMaterial color="#1E293B" metalness={0.8} roughness={0.28} />
      </mesh>
      {/* Textured Illuminated Glass-Window Skyscraper Shaft */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.29, 0.34, 0.96, 8]} />
        <meshPhysicalMaterial
          map={tex.skyscraperGlass}
          color="#E2E8F0"
          emissive={emissive}
          emissiveIntensity={0.22}
          metalness={0.65}
          roughness={0.18}
          clearcoat={0.8}
        />
      </mesh>
      <mesh position={[0, 1.32, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.3, 0.16, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.66, 0]} castShadow>
        <coneGeometry args={[0.26, 0.56, 8]} />
        <meshPhysicalMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={0.45}
          metalness={0.65}
          roughness={0.18}
          clearcoat={0.9}
        />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.1} />
      </mesh>
      {showShield && (
        <mesh ref={shieldRef} position={[0, 0.96, 0]} scale={0.001} visible={false}>
          <cylinderGeometry args={[0.48, 0.52, 1.78, 6, 1, true]} />
          <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.2} wireframe />
        </mesh>
      )}
    </group>
  );

  return (
    <group position={[0, 0.06, 0]}>
      {renderTower(-0.84, '#38BDF8', '#0284C7', false)}
      {renderTower(0.84, '#A855F7', '#7C3AED', true)}

      <group position={[0, 0.05, -0.1]}>
        <mesh position={[0, 1.24, 0]}>
          <torusGeometry args={[0.78, 0.075, 14, 36, Math.PI]} />
          <meshPhysicalMaterial map={tex.brushedBrass} metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1.24, 0]}>
          <torusGeometry args={[0.68, 0.03, 10, 36, Math.PI]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.7} />
        </mesh>
        <mesh position={[0, 2.02, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.16, 0.16, 0.16]} />
          <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1.8} />
        </mesh>
      </group>

      <mesh ref={pulseRef} position={[0, 1.3, -0.05]}>
        <sphereGeometry args={[0.14, 18, 18]} />
        <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={2.1} />
      </mesh>

      {/* Pattern Matching Prism on Engraved Brass Pedestal */}
      <group position={[0, 0.12, 0.62]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.28, 0.28, 8]} />
          <meshStandardMaterial map={tex.brushedBrass} metalness={0.88} roughness={0.22} />
        </mesh>
        <group ref={prismRef} position={[0, 0.62, 0]} scale={0.92}>
          <mesh>
            <octahedronGeometry args={[0.24, 0]} />
            <meshPhysicalMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={isPrism ? 1.5 : 0.7}
              metalness={0.2}
              roughness={0.08}
              clearcoat={1}
              transparent
              opacity={0.9}
            />
          </mesh>
        </group>
      </group>

      {/* Citadel Grand Architect */}
      <HumanoidEngineer
        position={[0.65, 0.02, 0.85]}
        rotation={[0, -0.65, 0]}
        suitColor="#4C1D95"
        accentColor="#F5C556"
        visorColor="#FDE047"
        hairColor="#1E1B4B"
        skinColor="#D9A07B"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};

/* ============================================================================
 * 3. GENERICS & COLLECTIONS ARENA — CNC <T> Gimbal Fabricator + Pneumatic Hash Silos + Operator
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
    if (outerGimbalRef.current) outerGimbalRef.current.rotation.y = t * 0.85;
    if (innerGimbalRef.current) {
      innerGimbalRef.current.rotation.x = t * 1.15;
      innerGimbalRef.current.rotation.z = t * 0.5;
    }
    if (coreShapeRef.current) {
      coreShapeRef.current.rotation.y = -t * 1.4;
      coreShapeRef.current.rotation.x = t * 0.7;
    }
    if (keyOrbRef.current) {
      const bucketIdx = Math.floor((t * 0.9) % 3) - 1;
      const drop = (t * 0.9) % 1;
      keyOrbRef.current.position.x = THREE.MathUtils.lerp(
        keyOrbRef.current.position.x,
        bucketIdx * 0.74,
        0.16
      );
      keyOrbRef.current.position.y = 1.18 - drop * 0.72;
    }
  });

  return (
    <group position={[0, 0.06, 0]}>
      {[-1.08, 1.08].map((x, i) => (
        <mesh key={i} position={[x, 0.85, -0.18]} castShadow>
          <boxGeometry args={[0.15, 1.65, 0.24]} />
          <meshPhysicalMaterial color="#334155" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 1.68, -0.18]} castShadow>
        <boxGeometry args={[2.32, 0.14, 0.26]} />
        <meshPhysicalMaterial map={tex.hazardStripes} color="#CBD5E1" metalness={0.75} roughness={0.3} />
      </mesh>

      <group position={[0, 1.56, 0.05]}>
        <mesh ref={outerGimbalRef}>
          <torusGeometry args={[0.48, 0.032, 12, 32]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.25} />
        </mesh>
        <mesh ref={innerGimbalRef}>
          <torusGeometry args={[0.36, 0.025, 10, 28]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.35} />
        </mesh>
        <mesh ref={coreShapeRef}>
          <icosahedronGeometry args={[0.2, 0]} />
          <meshPhysicalMaterial
            color="#38BDF8"
            emissive="#22D3EE"
            emissiveIntensity={1.0}
            metalness={0.5}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
      </group>

      {[-0.74, 0, 0.74].map((x, idx) => {
        const highlight = isBucket && idx === 1;
        return (
          <group key={idx} position={[x, 0, 0.05]}>
            <mesh position={[0, 0.12, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.32, 0.24, 16]} />
              <meshStandardMaterial map={tex.serverRack} color="#CBD5E1" metalness={0.78} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.56, 20, 1, true]} />
              <meshPhysicalMaterial
                color={highlight ? '#6EE7B7' : '#A5B4FC'}
                transparent
                opacity={0.3}
                roughness={0.06}
                clearcoat={1}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.22, 14]} />
              <meshStandardMaterial
                color={highlight ? '#10B981' : accent}
                emissive={highlight ? '#10B981' : accent}
                emissiveIntensity={highlight ? 1.6 : 0.65}
              />
            </mesh>
            <mesh position={[0, 0.82, 0]}>
              <cylinderGeometry args={[0.31, 0.22, 0.14, 18, 1, true]} />
              <meshStandardMaterial
                map={tex.brushedBrass}
                metalness={0.9}
                roughness={0.2}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}

      <mesh ref={keyOrbRef} position={[0, 0.95, 0.05]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={1.9} />
      </mesh>

      <HumanoidEngineer
        position={[0.92, 0.02, 0.88]}
        rotation={[0, -0.7, 0]}
        suitColor="#312E81"
        accentColor="#F5C556"
        visorColor="#22D3EE"
        hairColor="#92400E"
        skinColor="#F5CBA7"
        scale={0.48}
        pose="working"
        holdTablet
        paused={paused}
      />
    </group>
  );
};
