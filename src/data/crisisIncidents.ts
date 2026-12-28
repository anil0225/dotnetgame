import { DistrictId } from '../types/game';

export interface CrisisIncident {
  id: string;
  districtId: DistrictId;
  severity: 'P0 CRITICAL' | 'P1 HIGH';
  alertTitle: string;
  telemetry: string;
  visualCue: string;
  options: {
    label: string;
    isCorrect: boolean;
  }[];
  resolutionNote: string;
}

export const DISTRICT_LIVE_ACTION_LABEL: Record<DistrictId, string> = {
  'type-foundry': 'Toggle Boxing Pod',
  'oop-citadel': 'Toggle Sealed Shield',
  'generics-arena': 'Highlight Hash Bucket',
  'linq-factory': 'Start / Pulse Conveyor',
  'async-harbor': 'Dispatch Cargo Ship',
  'di-hub': 'Simulate Captive Bug',
  'design-patterns': 'Snap Decorator Rings',
  'clr-gc-island': 'Fire GC Laser Sweep',
  'concurrency-foundry': 'Engage Lock Blast Door',
  'aspnet-gateway': 'Trigger 401 Barrier',
  'efcore-vault': 'Toggle AsNoTracking()',
  'zero-alloc-express': 'Boost Native AOT Rail',
  'resilience-bastion': 'Trip Circuit Breaker',
  'grpc-streaming-hub': 'Pulse Bi-Di HTTP/2 Stream',
  'microservices-mesh': 'Commit Outbox Relay',
  'observability-aspire': 'Fire Distributed Trace',
};

export const CRISIS_INCIDENTS: CrisisIncident[] = [
  {
    id: 'cr-1',
    districtId: 'clr-gc-island',
    severity: 'P0 CRITICAL',
    alertTitle: 'Gen 2 GC Pause Storm (LOH Fragmentation)',
    telemetry: 'Allocating new byte[120_000] per HTTP request is flooding the Large Object Heap!',
    visualCue: 'gc-loh',
    options: [
      { label: 'Rent & Return buffers via ArrayPool<byte>.Shared', isCorrect: true },
      { label: 'Call GC.Collect() after every HTTP request', isCorrect: false },
      { label: 'Cast the byte[] to object to shrink it', isCorrect: false },
    ],
    resolutionNote: 'ArrayPool<byte>.Shared reuses large arrays and eliminates LOH Gen 2 spikes!',
  },
  {
    id: 'cr-2',
    districtId: 'async-harbor',
    severity: 'P0 CRITICAL',
    alertTitle: 'ThreadPool Starvation Outage',
    telemetry: 'API latency hit 12s! Workers are blocked inside _repo.GetAsync().Result.',
    visualCue: 'async-yield',
    options: [
      { label: 'Replace .Result with await all the way down', isCorrect: true },
      { label: 'Wrap .Result inside Task.Run(...).Wait()', isCorrect: false },
      { label: 'Change controller return type to async void', isCorrect: false },
    ],
    resolutionNote: 'Awaiting asynchronously releases ThreadPool workers during I/O waits.',
  },
  {
    id: 'cr-3',
    districtId: 'di-hub',
    severity: 'P0 CRITICAL',
    alertTitle: 'Captive Dependency Crash in Production',
    telemetry: 'Singleton ReportWorker captured Scoped AppDbContext — concurrent threads colliding!',
    visualCue: 'di-captive',
    options: [
      { label: 'Inject IServiceScopeFactory & call CreateScope() per job', isCorrect: true },
      { label: 'Register AppDbContext as Singleton too', isCorrect: false },
      { label: 'Mark ReportWorker static', isCorrect: false },
    ],
    resolutionNote: 'IServiceScopeFactory creates isolated, auto-disposed Scoped DbContexts safely.',
  },
  {
    id: 'cr-4',
    districtId: 'aspnet-gateway',
    severity: 'P0 CRITICAL',
    alertTitle: 'SocketException: Ephemeral Ports Exhausted',
    telemetry: 'Endpoint creates `using var c = new HttpClient()` on every call -> 15k TIME_WAIT sockets!',
    visualCue: 'asp-shortcircuit',
    options: [
      { label: 'Switch to pooled IHttpClientFactory / Typed Client', isCorrect: true },
      { label: 'Remove the `using` keyword and leak sockets', isCorrect: false },
      { label: 'Move UseAuthorization() before UseAuthentication()', isCorrect: false },
    ],
    resolutionNote: 'IHttpClientFactory pools HttpMessageHandlers and rotates DNS cleanly.',
  },
  {
    id: 'cr-5',
    districtId: 'efcore-vault',
    severity: 'P1 HIGH',
    alertTitle: 'N+1 SQL Query Storm (501 Queries / Request)',
    telemetry: 'Read-only GET /orders endpoint is lazy-loading Customer inside a foreach loop!',
    visualCue: 'ef-notracking',
    options: [
      { label: 'Use .AsNoTracking().Select(...) DTO projection in 1 query', isCorrect: true },
      { label: 'Call .ToListAsync() first, then .Where() in C#', isCorrect: false },
      { label: 'Call SaveChangesAsync() after every read', isCorrect: false },
    ],
    resolutionNote: 'Projection + AsNoTracking() collapses 501 round-trips into 1 lightweight SQL query.',
  },
  {
    id: 'cr-6',
    districtId: 'zero-alloc-express',
    severity: 'P1 HIGH',
    alertTitle: 'Parser Allocating 400 MB/s in Hot Loop',
    telemetry: 'CSV tokenizer calls line.Split(",") millions of times per second!',
    visualCue: 'za-span-slice',
    options: [
      { label: 'Slice in-place with ReadOnlySpan<char> (0 bytes allocated)', isCorrect: true },
      { label: 'Convert each char to object via boxing', isCorrect: false },
      { label: 'Use Reflection to read string fields', isCorrect: false },
    ],
    resolutionNote: 'ReadOnlySpan<char>.Slice operates directly on existing memory with 0 Heap allocations!',
  },
  {
    id: 'cr-7',
    districtId: 'concurrency-foundry',
    severity: 'P0 CRITICAL',
    alertTitle: 'Unbounded Telemetry Queue OOM Crash',
    telemetry: 'Traffic spike flooded Channel.CreateUnbounded<T>() — RAM climbed to 99%!',
    visualCue: 'con-channel',
    options: [
      { label: 'Switch to Channel.CreateBounded<T> with backpressure', isCorrect: true },
      { label: 'Put `await WriteAsync()` inside `lock (_obj)`', isCorrect: false },
      { label: 'Replace Channel with a plain List<T>', isCorrect: false },
    ],
    resolutionNote: 'Bounded Channels cap memory and apply clean async backpressure.',
  },
  {
    id: 'cr-8',
    districtId: 'linq-factory',
    severity: 'P1 HIGH',
    alertTitle: 'Duplicate DB Query From Double Enumeration',
    telemetry: 'Calling `.Any()` followed by `foreach` on deferred `IEnumerable<Order>` ran the query twice!',
    visualCue: 'linq-materialize',
    options: [
      { label: 'Materialize once with `.ToList()` before inspecting', isCorrect: true },
      { label: 'Chain `.Where(_ => true)` to cache results', isCorrect: false },
      { label: 'Replace `.Any()` with `.Count() > 0`', isCorrect: false },
    ],
    resolutionNote: 'Materializing once into a List prevents repeated deferred executions.',
  },
  {
    id: 'cr-9',
    districtId: 'design-patterns',
    severity: 'P1 HIGH',
    alertTitle: 'Cache & Logging Spaghetti in OrderRepository',
    telemetry: 'We need Redis caching + timing logs around IOrderRepository without editing SQL code!',
    visualCue: 'pattern-decorator',
    options: [
      { label: 'Wrap inner IOrderRepository with a Decorator class', isCorrect: true },
      { label: 'Turn OrderRepository into a public static Singleton', isCorrect: false },
      { label: 'Copy-paste SqlOrderRepository into 3 subclasses', isCorrect: false },
    ],
    resolutionNote: 'Decorator implements the same interface and stacks caching/logging cleanly.',
  },
  {
    id: 'cr-10',
    districtId: 'type-foundry',
    severity: 'P1 HIGH',
    alertTitle: 'Unexpected Shared State Mutation Bug',
    telemetry: 'Mutating `user2.Role = "Admin"` accidentally elevated `user1` too!',
    visualCue: 'record-clone',
    options: [
      { label: 'Use an immutable `record` and clone via `with { ... }`', isCorrect: true },
      { label: 'Box the class into `object` before mutating', isCorrect: false },
      { label: 'Cast the class to `dynamic`', isCorrect: false },
    ],
    resolutionNote: 'Records + `with` expressions guarantee non-destructive immutable updates.',
  },
  {
    id: 'cr-11',
    districtId: 'generics-arena',
    severity: 'P1 HIGH',
    alertTitle: 'O(N²) Lookup Timeout in Fraud Filter',
    telemetry: 'Checking 50k incoming IDs against `List<Guid>.Contains` takes 9 seconds!',
    visualCue: 'hash-bucket',
    options: [
      { label: 'Store blocked IDs in a HashSet<Guid> for O(1) lookups', isCorrect: true },
      { label: 'Switch to LinkedList<Guid>', isCorrect: false },
      { label: 'Keep List<Guid> and call Contains twice', isCorrect: false },
    ],
    resolutionNote: 'HashSet<Guid> routes directly to hash buckets in O(1) average time.',
  },
  {
    id: 'cr-12',
    districtId: 'oop-citadel',
    severity: 'P1 HIGH',
    alertTitle: 'Polymorphism Silently Ignored on Subclass',
    telemetry: '`Animal pet = new Dog(); pet.Speak()` printed base `"..."` instead of `"Woof"`!',
    visualCue: 'sealed-boost',
    options: [
      { label: 'Change `public new string Speak()` to `public override`', isCorrect: true },
      { label: 'Change `virtual` to `static`', isCorrect: false },
      { label: 'Mark `Animal` as `sealed`', isCorrect: false },
    ],
    resolutionNote: '`override` updates the vtable slot; `new` merely hides the base method.',
  },
  {
    id: 'cr-13',
    districtId: 'resilience-bastion',
    severity: 'P0 CRITICAL',
    alertTitle: 'Retry Storm Knocked Recovering Payments Offline',
    telemetry: '3,000 API pods are retrying POST /charges in synchronized waves with UseJitter=false!',
    visualCue: 'res-breaker-open',
    options: [
      { label: 'Enable Polly v8 UseJitter=true, Circuit Breaker & Idempotency-Key', isCorrect: true },
      { label: 'Increase MaxRetryAttempts to 50 with 0ms delay', isCorrect: false },
      { label: 'Disable AttemptTimeout so calls wait forever', isCorrect: false },
    ],
    resolutionNote: 'Jitter breaks up thundering herds, Circuit Breaker protects downstream, and Idempotency-Key prevents double charges!',
  },
  {
    id: 'cr-14',
    districtId: 'grpc-streaming-hub',
    severity: 'P0 CRITICAL',
    alertTitle: 'SignalR Live Updates Missing for 75% of Users',
    telemetry: 'Scaled API to 4 Kubernetes pods — broadcasts only reach users on the same pod!',
    visualCue: 'grpc-signalr',
    options: [
      { label: 'Attach a Redis Backplane (or Azure SignalR) to AddSignalR()', isCorrect: true },
      { label: 'Create a new GrpcChannel inside every controller call', isCorrect: false },
      { label: 'Register the SignalR Hub as Singleton', isCorrect: false },
    ],
    resolutionNote: 'A Redis Backplane fans SignalR group broadcasts out across every Kubernetes pod.',
  },
  {
    id: 'cr-15',
    districtId: 'microservices-mesh',
    severity: 'P0 CRITICAL',
    alertTitle: 'Dual-Write Ghost Orders & Redis Cache Stampede',
    telemetry: 'Pod crashed between Postgres commit & Kafka publish; 600 misses slammed SQL on key expiry!',
    visualCue: 'ms-outbox',
    options: [
      { label: 'Adopt Transactional Outbox + .NET 9 HybridCache stampede shield', isCorrect: true },
      { label: 'Put kafka.PublishAsync() inside a finally block', isCorrect: false },
      { label: 'Replace Postgres with EF Core InMemoryDatabase', isCorrect: false },
    ],
    resolutionNote: 'Outbox commits state + event atomically in SQL; HybridCache coalesces concurrent misses into 1 DB read!',
  },
  {
    id: 'cr-16',
    districtId: 'observability-aspire',
    severity: 'P0 CRITICAL',
    alertTitle: 'Kubernetes CrashLoopBackOff Storm During DB Failover',
    telemetry: '10-second Postgres failover caused /alive Liveness probe to kill all 24 API pods!',
    visualCue: 'obs-aspire',
    options: [
      { label: 'Keep /alive self-only and move Postgres check to /health Readiness', isCorrect: true },
      { label: 'Log errors using $"DB failed {ex}" string interpolation', isCorrect: false },
      { label: 'Disable OpenTelemetry ActivitySource tracing', isCorrect: false },
    ],
    resolutionNote: 'Readiness pauses traffic cleanly during DB failover without killing healthy API pods!',
  },
];
