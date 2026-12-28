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
import {
  GrpcStreamingSim,
  MicroservicesMeshSim,
  ObservabilityAspireSim,
  ResilienceBastionSim,
} from './simulators/Tier4Simulators';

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
    'Stack Forge Altar & Cog = Stack Value Types',
    'Frosted-Glass Sanctum = Managed Heap',
    'Arcing Crystal = Boxing Allocation',
  ],
  'oop-citadel': [
    'Castle Gate & Halo Arch = Interface Contract',
    'Twin Fortress Keeps = Concrete Implementations',
    'Amber Prism = Pattern Matching',
  ],
  'generics-arena': [
    'Celestial Astrolabe = Reified <T> Blueprint',
    'Glass Silos = Dictionary Hash Buckets',
    'Cyan Orbs = O(1) Key Routing',
  ],
  'linq-factory': [
    'Cog-Driven Stream = Lazy IEnumerable Pipeline',
    'Amber Optical Arch = Where() Filter',
    'Amethyst Prism Arch = Select() Projection',
  ],
  'async-harbor': [
    'Sailing Vessels = ThreadPool Workers',
    'Coastal Lighthouse = Async Coordinator',
    'Offshore Crystal Beacon = Non-Blocking I/O',
  ],
  'di-hub': [
    'Central Crystal Core = Singleton Service',
    'Frosted-Glass Domes = Scoped Request Bays',
    'Orbiting Gold Sparks = Transient Instances',
  ],
  'design-patterns': [
    'Courtyard Fountain & Crystal = Swappable Strategy',
    'Nested Gold/Emerald Rings = Decorator Wrappers',
    'Front Obelisk Trail = Chain of Responsibility',
  ],
  'clr-gc-island': [
    'Classical Temple = Call Stack Sanctuary',
    '3 Crystal Terraces = Gen 0 / Gen 1 / Gen 2 + LOH',
    'Golden Astrolabe Sentinel = Garbage Collector',
  ],
  'concurrency-foundry': [
    'Energy Barrier Gate = Lock / SemaphoreSlim',
    'Luminous Pods = Competing Threads',
    'Glass Conduit = Bounded Channel<T>',
  ],
  'aspnet-gateway': [
    '4 Golden Portal Arches = Middleware Pipeline',
    'Crystal Dart = HTTP Request',
    'Crimson Barrier = Short-Circuit Middleware',
  ],
  'efcore-vault': [
    'Fortress Vault & Chest = SQL Database',
    'Left Crystal Pedestal = EF Change Tracker',
    'Wireframe Crystals = AsNoTracking() Mode',
  ],
  'zero-alloc-express': [
    'Glowing Viaduct Sleepers = Contiguous Memory Buffer',
    'Electric Bullet Train = Zero-Alloc Span<T> Slice',
    'Overhead Halo Turbine = Native AOT Compiler',
  ],
  'resilience-bastion': [
    'Fortress Shield Dome = Circuit Breaker (Closed/Open)',
    'Staggered Orbs = Exponential Retry + Jitter',
    'Front Gold Cylinders = Token Bucket Rate Limiter',
  ],
  'grpc-streaming-hub': [
    'Twin Monoliths = HTTP/2 Client & Server',
    'Dual Fiber Arcs = Bi-Directional Protobuf Stream',
    'Overhead Halo = SignalR Multi-Pod Broadcast',
  ],
  'microservices-mesh': [
    'Center Chest Altar = Atomic SQL + Transactional Outbox',
    'Translucent Ring = .NET 9 HybridCache Stampede Shield',
    '3 Hex Nodes = Order / Payment / Inventory Services',
  ],
  'observability-aspire': [
    'Classical Observatory = .NET Aspire AppHost Core',
    'Golden Astrolabe = OpenTelemetry ActivitySource',
    '4 Glowing Bars = Distributed Trace Span Waterfall',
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
    case 'resilience-bastion':
      return <ResilienceBastionSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'grpc-streaming-hub':
      return <GrpcStreamingSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'microservices-mesh':
      return <MicroservicesMeshSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
    case 'observability-aspire':
      return <ObservabilityAspireSim cue={visualCue} accent={accentColor} active={isSelected} actionPulse={actionPulse} paused={paused} />;
  }
};
