import { Tier } from '../types/game';

export interface BossShieldStage {
  shieldNumber: 1 | 2 | 3;
  shieldName: string; // e.g. "Shield I: Core Semantics"
  prompt: string;
  code: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TierBoss {
  tier: Tier;
  name: string;
  epithet: string;
  accentColor: string;
  xpReward: number;
  lore: string;
  shields: [BossShieldStage, BossShieldStage, BossShieldStage];
}

export const TIER_BOSSES: TierBoss[] = [
  {
    tier: 1,
    name: 'The Polymorphic Hydra',
    epithet: 'Guardian of Tier 1 · C# Foundations',
    accentColor: '#22D3EE',
    xpReward: 300,
    lore: 'Shatter all three shields — Value/Reference Semantics, Virtual Dispatch Edge Cases, and Collection Complexity — to claim the Foundations Sigil and open Tier 2.',
    shields: [
      {
        shieldNumber: 1,
        shieldName: 'Shield I: Core Semantics',
        prompt: 'What does this C# snippet output?',
        code: `record User(string Name);
var a = new User("Ada");
var b = a with { Name = "Ada" };
Console.WriteLine($"{a == b}, {ReferenceEquals(a, b)}");`,
        options: [
          'True, True',
          'True, False',
          'False, False',
          'False, True',
        ],
        correctIndex: 1,
        explanation:
          '`record` uses value-based equality (`a == b` is `True`), while `with` always allocates a distinct clone (`ReferenceEquals` is `False`).',
      },
      {
        shieldNumber: 2,
        shieldName: 'Shield II: Production Edge Case',
        prompt: 'Why can mutating a field used in `GetHashCode()` break a `Dictionary<Key, Value>`?',
        code: `var map = new Dictionary<MutableKey, string>();
var k = new MutableKey { Id = 1 };
map[k] = "Vault";
k.Id = 2; // Mutated AFTER insertion!
bool found = map.ContainsKey(k);`,
        options: [
          'It throws OutOfMemoryException',
          '`found` is `false` because the entry sits in bucket hash(1) while lookup probes bucket hash(2)',
          'Dictionary automatically rehashes on property setter',
          'It overwrites all other entries in the dictionary',
        ],
        correctIndex: 1,
        explanation:
          'Hash buckets are chosen at insertion time. Mutating a key’s hash fields strands the entry in the old bucket — always use immutable keys (`record` / `readonly struct`).',
      },
      {
        shieldNumber: 3,
        shieldName: 'Shield III: Performance & Scale',
        prompt: 'A tight loop runs 10M times per second calling an interface method on a `struct` passed as `IComparable`. What is the hidden cost?',
        code: `void SortFast(IComparable a, IComparable b) => a.CompareTo(b);
// Called with int / Point structs 10,000,000 times`,
        options: [
          'Zero cost — interfaces never allocate',
          'Every call boxes the value type onto the Managed Heap! Fix by using generics `where T : IComparable<T>`',
          'Stack overflow after 1,000 calls',
          'The JIT refuses to compile struct interfaces',
        ],
        correctIndex: 1,
        explanation:
          'Passing a value type as a non-generic interface parameter boxes it on the Heap! Using a constrained generic `<T> where T : IComparable<T>` eliminates boxing completely.',
      },
    ],
  },
  {
    tier: 2,
    name: 'The Deadlock Leviathan',
    epithet: 'Guardian of Tier 2 · Modern .NET & Patterns',
    accentColor: '#A855F7',
    xpReward: 350,
    lore: 'Break the three shields of Lazy LINQ, Async State Machines, and DI/Pattern Architecture to forge the Modern .NET Sigil and ascend to Tier 3.',
    shields: [
      {
        shieldNumber: 1,
        shieldName: 'Shield I: Deferred Semantics',
        prompt: 'You build a LINQ filter inside a loop capturing the loop variable, or modify the source before `ToList()`. Which statement is TRUE?',
        code: `var list = new List<int> { 10, 20, 30 };
var q = list.Where(x => x >= 20);
list.Clear();
var count = q.Count();`,
        options: [
          '`count` is 2 because `Where` snapshotted `list`',
          '`count` is 0 because `Where` is deferred and evaluates when `Count()` runs',
          'Throws `InvalidOperationException` on `list.Clear()`',
          '`count` is 3',
        ],
        correctIndex: 1,
        explanation:
          'Deferred operators like `Where` do not materialize until a terminal operator (`Count`, `ToList`, `foreach`) executes — by then `list` is empty!',
      },
      {
        shieldNumber: 2,
        shieldName: 'Shield II: Production Edge Case',
        prompt: 'A `BackgroundService` (registered as Singleton) needs to write audit rows via Scoped `AppDbContext`. What happens if it injects `AppDbContext` directly in its constructor?',
        code: `public class AuditWorker(AppDbContext db) : BackgroundService { ... }`,
        options: [
          'DI automatically creates a new DbContext per loop iteration',
          'Captive Dependency bug: startup fails under `ValidateScopes` (or corrupts DbContext across concurrent jobs)',
          'DbContext becomes thread-safe automatically',
          'It compiles into a Transient service',
        ],
        correctIndex: 1,
        explanation:
          'Inject `IServiceScopeFactory` and wrap each iteration in `using var scope = _factory.CreateScope()` to resolve a fresh Scoped `AppDbContext`.',
      },
      {
        shieldNumber: 3,
        shieldName: 'Shield III: Architecture & Scale',
        prompt: 'You must add distributed caching, retry policies, and timing metrics around `IPaymentClient` without editing its implementation or callers, and run 3 independent API calls concurrently. Best combo?',
        code: `// Need cross-cutting layers + parallel I/O`,
        options: [
          'Static Singleton + sequential `await` calls + `.Result`',
          'Stack Decorator classes implementing `IPaymentClient` + start all 3 tasks and `await Task.WhenAll(...)`',
          'Deep 5-level inheritance + `async void` methods',
          'Wrap every I/O call in `Task.Run(...).Wait()`',
        ],
        correctIndex: 1,
        explanation:
          'Decorators cleanly layer caching/retries/metrics behind `IPaymentClient`, while `await Task.WhenAll(...)` executes independent I/O concurrently without blocking ThreadPool threads.',
      },
    ],
  },
  {
    tier: 3,
    name: 'The Gen-2 Dragon',
    epithet: 'Final Boss · CLR Internals, Backend & Zero-Alloc',
    accentColor: '#F43F5E',
    xpReward: 450,
    lore: 'Conquer the ultimate production dragon across GC/LOH, EF Core & ASP.NET Core, and Zero-Alloc `Span<T>` / Native AOT to claim the title of Principal .NET Architect!',
    shields: [
      {
        shieldNumber: 1,
        shieldName: 'Shield I: Memory & GC Internals',
        prompt: 'Your high-RPS service allocates a `new byte[90_000]` buffer per request and holds a static `Dictionary` that never evicts entries. What two problems occur?',
        code: `static readonly Dictionary<string, byte[]> _cache = new();
void Handle(string id) => _cache[id] = new byte[90_000];`,
        options: [
          'Both buffers stay in Gen 0 forever with zero overhead',
          '90 KB hits the LOH (>= 85,000 bytes) causing Gen 2 pauses, AND the static root causes an unbounded managed memory leak',
          'GC automatically deletes oldest static dictionary entries',
          'Only affects debug builds',
        ],
        correctIndex: 1,
        explanation:
          'Objects >= 85,000 bytes bypass Gen 0 straight to the LOH (collected only in full Gen 2 sweeps), and static collections are GC roots that keep entries alive forever unless bounded/evicted!',
      },
      {
        shieldNumber: 2,
        shieldName: 'Shield II: Production Backend Scale',
        prompt: 'An ASP.NET Core GET endpoint runs slow under load: it instantiates `using var http = new HttpClient()` AND queries `await db.Orders.ToListAsync()` before `.Where(o => o.IsOpen)`. Pick the complete fix:',
        code: `// Fixing both Socket Exhaustion and EF Core Full-Table Scan`,
        options: [
          'Remove `using` on `HttpClient` and add `.AsEnumerable()`',
          'Use `IHttpClientFactory` (pooled handlers) + `db.Orders.AsNoTracking().Where(o => o.IsOpen).Select(...).ToListAsync(ct)`',
          'Move `UseAuthorization()` before `UseAuthentication()`',
          'Put `await` inside `lock(_gate)` to serialize requests',
        ],
        correctIndex: 1,
        explanation:
          '`IHttpClientFactory` eliminates TCP `TIME_WAIT` socket exhaustion, while filtering on `IQueryable` with `.AsNoTracking().Select(...)` pushes `WHERE` into SQL and skips Change Tracker snapshots.',
      },
      {
        shieldNumber: 3,
        shieldName: 'Shield III: Zero-Alloc & Native AOT',
        prompt: 'You are building a Native AOT microservice parsing 100k headers/sec and serializing JSON. Which approach achieves near-zero GC allocations and full AOT compatibility?',
        code: `// Hot-path parser + JSON output under <PublishAot>true</PublishAot>`,
        options: [
          '`string.Split()` + reflection-based `JsonSerializer.Serialize(obj)`',
          '`ReadOnlySpan<char>.Slice(...)` (sync) + `Memory<T>` across `await` + Roslyn Source-Generated `JsonSerializerContext`',
          'Hold `Span<char>` across `await` + `dynamic` JSON serialization',
          'Await the same `ValueTask<string>` twice to cache its result',
        ],
        correctIndex: 1,
        explanation:
          '`ReadOnlySpan<char>` slices at 0 bytes allocated, `Memory<T>` safely crosses `await`, and `[JsonSerializable]` Source Generators eliminate runtime reflection for Native AOT!',
      },
    ],
  },
  {
    tier: 4,
    name: 'The Distributed Cascade Titan',
    epithet: 'Cloud Boss · Resilience, gRPC, Microservices & OTel',
    accentColor: '#EC4899',
    xpReward: 550,
    lore: 'Shatter all three shields of distributed cloud survival — Retry Storms & Idempotency, Dual-Write Outbox & HybridCache Stampedes, and gRPC Deadlines & OpenTelemetry — to earn the Cloud Staff Architect Sigil!',
    shields: [
      {
        shieldNumber: 1,
        shieldName: 'Shield I: Resilience & Retry Storms',
        prompt: 'During a brief payment outage, 4,000 API pods retry `POST /charges` simultaneously with fixed backoff and no `Idempotency-Key`. What two disasters strike?',
        code: `// Retrying POST /charges without Jitter or Idempotency-Key`,
        options: [
          'HTTP/2 automatically deduplicates all 4,000 POST bodies',
          'A synchronized thundering herd knocks the recovering service offline AND retries can double-charge customers',
          'Polly v8 converts POST into GET on retry',
          'Circuit breakers only work on gRPC, not HTTP',
        ],
        correctIndex: 1,
        explanation:
          'Always enable `UseJitter = true` + Circuit Breakers (`AddStandardResilienceHandler()`) AND attach a deterministic `Idempotency-Key` on retried mutations!',
      },
      {
        shieldNumber: 2,
        shieldName: 'Shield II: Outbox & Cache Stampedes',
        prompt: 'OrderService commits to Postgres, then crashes before publishing to Kafka — meanwhile 500 concurrent requests miss a hot expired Redis key and crush SQL. Pick the complete modern .NET fix:',
        code: `// Eliminating Dual-Write Ghost Orders + Redis Cache Stampede`,
        options: [
          'Publish to Kafka inside a `finally` block and disable Redis',
          'Use the Transactional Outbox (Order + OutboxMessage in 1 SQL tx + idempotent Inbox consumers) AND `.NET 9 HybridCache.GetOrCreateAsync` stampede protection',
          'Switch Postgres to EF Core `UseInMemoryDatabase()`',
          'Wrap both Postgres and Kafka inside a C# `lock(_obj)`',
        ],
        correctIndex: 1,
        explanation:
          'Transactional Outbox makes state + event atomic in SQL, while `.NET 9 HybridCache` coalesces 500 simultaneous cache misses into a single backend query!',
      },
      {
        shieldNumber: 3,
        shieldName: 'Shield III: gRPC, Probes & Telemetry',
        prompt: 'Your microservices run on Kubernetes with gRPC internal calls and OpenTelemetry. Which production configuration is 100% sound?',
        code: `// Production Cloud-Native .NET Checklist`,
        options: [
          'Check Postgres inside `/alive` Liveness probe, omit gRPC deadlines, and log via `$"Order {id}"`',
          'Propagate gRPC `deadline`s, keep `/alive` self-only (DB checks in `/health` Readiness), log via `[LoggerMessage]`, and trace end-to-end with `ActivitySource`',
          'Create a brand-new `GrpcChannel` per request and renumber `.proto` tags each release',
          'Run SignalR across 6 pods without a backplane and benchmark in Debug mode',
        ],
        correctIndex: 1,
        explanation:
          'Propagated gRPC deadlines stop wasted downstream work, separated `/alive` vs `/health` probes prevent K8s CrashLoop storms, and `[LoggerMessage]` + OpenTelemetry keep observability fast and crystal-clear!',
      },
    ],
  },
];
