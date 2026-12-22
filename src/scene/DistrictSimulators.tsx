import React from 'react';
import { DistrictId } from '../types/game';
import {
  GenericsArenaSim,
  OopCitadelSim,
  TypeFoundrySim,
} from './simulators/Tier1Simulators';
import {
  AsyncHarborSim,
  DesignPatternsSim,
  DiHubSim,
  LinqFactorySim,
} from './simulators/Tier2Simulators';
import {
  AspNetGatewaySim,
  ClrGcIslandSim,
  ConcurrencyFoundrySim,
  EfCoreVaultSim,
  ZeroAllocExpressSim,
} from './simulators/Tier3Simulators';

interface SimulatorProps {
  districtId: DistrictId;
  visualCue: string;
  accentColor: string;
  isSelected: boolean;
  isLocked: boolean;
  actionPulse?: number;
  paused?: boolean;
}

export const DISTRICT_VISUAL_LEGENDS: Record<DistrictId, string[]> = {
  'type-foundry': [
    'Hydraulic Press = Stack Value Types',
    'Glass Containment Core = Managed Heap',
    'Floating Pod = Boxing Allocation',
  ],
  'oop-citadel': [
    'Portal Arch = Interface Contract',
    'Twin Spires = Concrete Implementations',
    'Crystal Prism = Pattern Matching',
  ],
  'generics-arena': [
    'Gimbal CNC = Reified <T> Blueprint',
    'Glass Silos = Dictionary Hash Buckets',
    'Blue Orbs = O(1) Key Routing',
  ],
  'linq-factory': [
    'Conveyor Belt = Lazy IEnumerable Stream',
    'Amber Laser = Where() Filter',
    'Purple Press = Select() Projection',
  ],
  'async-harbor': [
    'Silk-Sail Yachts = ThreadPool Workers',
    'Marble Quay = Active Request Queue',
    'Offshore Pavilion = Non-Blocking Async I/O',
  ],
  'di-hub': [
    'Tokamak Core = Singleton Service',
    'Glass Domes = Scoped Request Bays',
    'Orbiting Drones = Transient Instances',
  ],
  'design-patterns': [
    'Center Crystal = Swappable Strategy',
    'Nested Rings = Decorator Wrappers',
    'Front Aqueduct = Chain of Responsibility',
  ],
  'clr-gc-island': [
    'Stained-Glass Spire = Call Stack Frames',
    '3 Gilded Terraces = Gen 0 / Gen 1 / Gen 2 + LOH',
    'Winged Gold Sentinel = Garbage Collector',
  ],
  'concurrency-foundry': [
    'Blast Door = Lock / SemaphoreSlim',
    'Bullet Pods = Competing Threads',
    'Glass Tube = Bounded Channel<T>',
  ],
  'aspnet-gateway': [
    '4 Highway Arches = Middleware Pipeline',
    'Courier Shuttle = HTTP Request',
    'Side Hangar = Pooled HttpClientFactory',
  ],
  'efcore-vault': [
    'Armored Vault = SQL Database',
    'Left Console = EF Change Tracker',
    'Wireframe Cubes = AsNoTracking() Mode',
  ],
  'zero-alloc-express': [
    'Rail Sleepers = Contiguous Memory Buffer',
    'Maglev Train = Zero-Alloc Span<T> Slice',
    'Spinning Turbine = Native AOT Compiler',
  ],
};

export const DistrictSimulator: React.FC<SimulatorProps> = ({
  districtId,
  visualCue,
  accentColor,
  isSelected,
  isLocked,
  actionPulse = 0,
  paused = false,
}) => {
  if (isLocked) {
    return (
      <group position={[0, 0.92, 0]}>
        <mesh rotation={[0.4, 0.6, 0]}>
          <octahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial
            color="#334155"
            wireframe
            emissive="#475569"
            emissiveIntensity={0.4}
          />
        </mesh>
        <mesh rotation={[-0.3, 0.4, 0]}>
          <icosahedronGeometry args={[0.36, 0]} />
          <meshPhysicalMaterial
            color="#1E293B"
            metalness={0.85}
            roughness={0.2}
            transparent
            opacity={0.7}
          />
        </mesh>
      </group>
    );
  }

  switch (districtId) {
    case 'type-foundry':
      return <TypeFoundrySim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'oop-citadel':
      return <OopCitadelSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'generics-arena':
      return <GenericsArenaSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'linq-factory':
      return <LinqFactorySim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'async-harbor':
      return <AsyncHarborSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'di-hub':
      return <DiHubSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'design-patterns':
      return <DesignPatternsSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'clr-gc-island':
      return <ClrGcIslandSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'concurrency-foundry':
      return <ConcurrencyFoundrySim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'aspnet-gateway':
      return <AspNetGatewaySim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'efcore-vault':
      return <EfCoreVaultSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'zero-alloc-express':
      return <ZeroAllocExpressSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
  }
};
