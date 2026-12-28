export interface InterviewQuestion {
  id: string;
  pillarId: string;
  pillarLabel: string;
  level: 'Mid' | 'Senior' | 'Principal';
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InterviewTrack {
  id: 'sprint' | 'standard' | 'crucible';
  name: string;
  subtitle: string;
  durationSeconds: number;
  questionCount: number;
  badge: string;
  xpReward: number;
}

export const INTERVIEW_TRACKS: InterviewTrack[] = [
  {
    id: 'sprint',
    name: 'Mid-Level .NET Sprint',
    subtitle: '6 strict questions · C# Core, LINQ, Async & DI',
    durationSeconds: 10 * 60,
    questionCount: 6,
    badge: '10 MIN',
    xpReward: 220,
  },
  {
    id: 'standard',
    name: 'Senior .NET Technical Round',
    subtitle: '10 strict questions · Full-Stack .NET, Patterns, EF Core & GC',
    durationSeconds: 20 * 60,
    questionCount: 10,
    badge: '20 MIN',
    xpReward: 380,
  },
  {
    id: 'crucible',
    name: 'Principal Architect Crucible',
    subtitle: '14 deep questions · CLR, Concurrency, Span<T>, Resilience, gRPC & Cloud Mesh',
    durationSeconds: 30 * 60,
    questionCount: 14,
    badge: '30 MIN',
    xpReward: 560,
  },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'iq-1',
    pillarId: 'types-oop',
    pillarLabel: 'Types & OOP',
    level: 'Mid',
    prompt: 'When should you prefer a `readonly record struct` over a regular `record` (class)?',
    options: [
      'For large mutable domain aggregates with 25 properties',
      'For small (<= 16 bytes), short-lived, immutable value objects (like `Money` or `Coordinate`) to avoid Heap allocations',
      'Whenever you need inheritance between record types',
      'Whenever the type must be nullable without `Nullable<T>`',
    ],
    correctIndex: 1,
    explanation: '`readonly record struct` stays on the Stack with zero Heap allocation and avoids defensive copies.',
  },
  {
    id: 'iq-2',
    pillarId: 'types-oop',
    pillarLabel: 'Types & OOP',
    level: 'Mid',
    prompt: 'Why does marking a concrete class `sealed` improve runtime performance in modern .NET?',
    options: [
      'It moves the class from Heap to Stack',
      'It enables the JIT compiler to devirtualize interface/virtual calls and inline them directly',
      'It disables Garbage Collection for that class',
      'It automatically compiles the class with Native AOT',
    ],
    correctIndex: 1,
    explanation: 'Knowing no derived class exists lets the JIT replace indirect vtable dispatches with direct inlined calls.',
  },
  {
    id: 'iq-3',
    pillarId: 'generics',
    pillarLabel: 'Generics & Collections',
    level: 'Mid',
    prompt: 'Why is `FrozenDictionary<string, Handler>` (.NET 8+) faster than `Dictionary<string, Handler>` for static routing tables?',
    options: [
      'It runs lookups on a background thread',
      'It spends extra time once at creation to build an optimized immutable hash layout tailored for ultra-fast concurrent reads',
      'It uses a LinkedList internally',
      'It skips calling `GetHashCode()`',
    ],
    correctIndex: 1,
    explanation: '`FrozenDictionary` optimizes bucket layout and hashing upfront for read-heavy static lookup tables.',
  },
  {
    id: 'iq-4',
    pillarId: 'linq',
    pillarLabel: 'LINQ & Queries',
    level: 'Mid',
    prompt: 'What is the critical runtime difference between passing a lambda to `IEnumerable<T>.Where` vs. `IQueryable<T>.Where`?',
    options: [
      'No difference — both execute identically in C# memory',
      '`IEnumerable` compiles to an executable `Func<T,bool>` delegate in RAM; `IQueryable` captures an `Expression<Func<T,bool>>` tree so providers like EF Core can translate it to SQL',
      '`IQueryable` always runs faster on in-memory arrays',
      '`IEnumerable` translates directly to T-SQL',
    ],
    correctIndex: 1,
    explanation: 'Expression trees let EF Core inspect the AST and emit SQL `WHERE` clauses instead of pulling whole tables into memory.',
  },
  {
    id: 'iq-5',
    pillarId: 'async-con',
    pillarLabel: 'Async & Concurrency',
    level: 'Mid',
    prompt: 'In an ASP.NET Core controller, you have 3 independent external API calls taking 100ms, 150ms, and 200ms. What is the optimal latency and pattern?',
    options: [
      '450ms using sequential `await` so only one socket opens',
      '~200ms by starting all 3 `Task`s first and awaiting `Task.WhenAll(t1, t2, t3)`',
      '~100ms using `Task.Run` around each call',
      '~200ms using `Task.WaitAll(t1, t2, t3)`',
    ],
    correctIndex: 1,
    explanation: 'Starting all 3 tasks concurrently and using non-blocking `await Task.WhenAll` runs I/O in parallel without blocking ThreadPool threads.',
  },
  {
    id: 'iq-6',
    pillarId: 'di-patterns',
    pillarLabel: 'DI & Design Patterns',
    level: 'Mid',
    prompt: 'How do you cleanly add Redis caching and telemetry around an existing `IProductCatalog` service without modifying `SqlProductCatalog`?',
    options: [
      'Add `if (useCache)` flags inside `SqlProductCatalog`',
      'Create a Decorator (`CachedProductCatalog : IProductCatalog`) wrapping the inner `IProductCatalog`',
      'Expose a `public static` cache inside `Program.cs`',
      'Make `SqlProductCatalog` inherit from `MemoryCache`',
    ],
    correctIndex: 1,
    explanation: 'The Decorator pattern preserves the exact interface contract and stacks cross-cutting behavior cleanly.',
  },
  {
    id: 'iq-7',
    pillarId: 'di-patterns',
    pillarLabel: 'DI & Design Patterns',
    level: 'Senior',
    prompt: 'A `Singleton` service needs live configuration reloads when `appsettings.json` changes on disk. What happens if it injects `IOptionsSnapshot<MyConfig>`?',
    options: [
      'It reloads cleanly on every property read',
      'Captive Dependency error! `IOptionsSnapshot<T>` is Scoped — inject `IOptionsMonitor<MyConfig>` in Singletons instead',
      'It reads config once at startup and ignores changes',
      'It converts the Singleton into Transient',
    ],
    correctIndex: 1,
    explanation: '`IOptionsSnapshot<T>` is Scoped (per request); `IOptionsMonitor<T>` is Singleton and supports live `.CurrentValue` + `OnChange`.',
  },
  {
    id: 'iq-8',
    pillarId: 'clr-gc',
    pillarLabel: 'CLR & Garbage Collector',
    level: 'Senior',
    prompt: 'Why should production .NET services avoid calling `GC.Collect()` manually?',
    options: [
      '`GC.Collect()` only frees Stack frames',
      'It forces unnecessary stop-the-world pauses, promotes short-lived Gen 0 objects prematurely to Gen 1/2, and disrupts the GC’s self-tuning budgets',
      'It deletes `IDisposable` unmanaged file handles',
      'It causes a compile error in Release builds',
    ],
    correctIndex: 1,
    explanation: 'The .NET GC dynamically tunes generation thresholds; forced collections hurt throughput and artificially age temporary objects.',
  },
  {
    id: 'iq-9',
    pillarId: 'aspnet-ef',
    pillarLabel: 'ASP.NET & EF Core',
    level: 'Senior',
    prompt: 'An EF Core query loads an Order with 4 separate `.Include()` collection navigations and returns 50,000 duplicate rows over the wire. How do you fix this Cartesian Explosion?',
    options: [
      'Switch to `.AsTracking()`',
      'Use `.AsSplitQuery()` (or project only needed fields via `.Select(...)`)',
      'Call `.ToList()` before `.Include()`',
      'Disable primary keys on child tables',
    ],
    correctIndex: 1,
    explanation: '`.AsSplitQuery()` executes separate SQL queries per collection navigation instead of one giant multiplying JOIN.',
  },
  {
    id: 'iq-10',
    pillarId: 'aspnet-ef',
    pillarLabel: 'ASP.NET & EF Core',
    level: 'Senior',
    prompt: 'What happens if you use `using var client = new HttpClient()` inside a high-traffic Minimal API endpoint?',
    options: [
      'Connections are instantly recycled in 0ms',
      'Closed sockets linger in OS `TIME_WAIT`, eventually exhausting ephemeral TCP ports (`SocketException`)',
      'DNS entries stay cached forever',
      'Kestrel automatically upgrades it to `IHttpClientFactory`',
    ],
    correctIndex: 1,
    explanation: 'Use `IHttpClientFactory` (or a long-lived `SocketsHttpHandler` with `PooledConnectionLifetime`) to pool sockets and refresh DNS.',
  },
  {
    id: 'iq-11',
    pillarId: 'async-con',
    pillarLabel: 'Async & Concurrency',
    level: 'Principal',
    prompt: 'When implementing an async producer-consumer worker in .NET 8/9, why is `Channel.CreateBounded<T>` preferred over `ConcurrentQueue<T>` + `Task.Delay` polling?',
    options: [
      '`ConcurrentQueue<T>` is not thread-safe',
      'Bounded `Channel<T>` provides true async signaling (`ReadAllAsync`), zero busy-polling, and built-in memory backpressure (`BoundedChannelFullMode.Wait`)',
      '`Channel<T>` persists messages to SQL Server automatically',
      'Bounded channels run without using the ThreadPool',
    ],
    correctIndex: 1,
    explanation: '`System.Threading.Channels` is purpose-built for high-throughput async producer-consumer pipelines with backpressure.',
  },
  {
    id: 'iq-12',
    pillarId: 'perf-aot',
    pillarLabel: 'Zero-Alloc & AOT',
    level: 'Principal',
    prompt: 'Why is `Span<T>` declared as a `ref struct`, and how does that affect async methods and class fields?',
    options: [
      'It forces `Span<T>` onto the Large Object Heap for speed',
      'It guarantees `Span<T>` lives strictly on the Stack (enabling safe, zero-alloc interior pointers without GC tearing), which means it cannot be boxed, stored in regular class fields, or kept across `await` — use `Memory<T>` there instead',
      'It makes `Span<T>` thread-safe across all CPU cores automatically',
      'It allows `Span<T>` to be serialized directly with reflection JSON',
    ],
    correctIndex: 1,
    explanation: 'Stack-only `ref struct` enforcement prevents torn struct pointers and lets the JIT emit ultra-fast bounds-elided machine code.',
  },
  {
    id: 'iq-13',
    pillarId: 'resilience-grpc',
    pillarLabel: 'Resilience & gRPC',
    level: 'Senior',
    prompt: 'In `Microsoft.Extensions.Http.Resilience` (Polly v8), why should `AttemptTimeout` sit *inside* `Retry` while `TotalRequestTimeout` sits *outside* `Retry`?',
    options: [
      'So retries never time out',
      'AttemptTimeout bounds each individual slow try so Retry can fire, while TotalRequestTimeout caps the combined latency of all retries + jittered backoff delays',
      'Because Polly v8 forbids configuring both timeouts together',
      'So Circuit Breaker runs before TotalRequestTimeout',
    ],
    correctIndex: 1,
    explanation: 'The standard pipeline order (TotalTimeout → Retry → CircuitBreaker → AttemptTimeout) ensures tight per-attempt failure detection and a strict overall SLA.',
  },
  {
    id: 'iq-14',
    pillarId: 'resilience-grpc',
    pillarLabel: 'Resilience & gRPC',
    level: 'Senior',
    prompt: 'Why must you mark deleted fields as `reserved` instead of reusing their tag numbers in a gRPC `.proto` contract?',
    options: [
      'C# refuses to compile duplicate property names across files',
      'Protobuf identifies fields on the binary wire strictly by integer tag number, so reusing a retired tag corrupts deserialization for older deployed clients/servers',
      'HTTP/2 drops packets with tag numbers under 10',
      'gRPC only allows 16 fields per message',
    ],
    correctIndex: 1,
    explanation: 'Backward/forward wire compatibility in Protobuf depends on permanent, never-reused numeric tags.',
  },
  {
    id: 'iq-15',
    pillarId: 'cloud-otel',
    pillarLabel: 'Microservices & OTel',
    level: 'Principal',
    prompt: 'How do Transactional Outbox and an Idempotent Inbox work together to achieve reliable event-driven microservices?',
    options: [
      'Outbox locks both Postgres and Kafka with two-phase commit (2PC)',
      'Outbox commits business state + event atomically in 1 local SQL transaction (guaranteeing at-least-once relay), while the consumer’s Inbox deduplicates redelivered `MessageId`s for effectively-once processing',
      'Inbox replaces the message broker entirely',
      'Outbox eliminates the need for database indexes',
    ],
    correctIndex: 1,
    explanation: 'Combining local ACID Outbox writes with idempotent Inbox consumers avoids fragile 2PC while eliminating silent event loss and duplicate side effects.',
  },
  {
    id: 'iq-16',
    pillarId: 'cloud-otel',
    pillarLabel: 'Microservices & OTel',
    level: 'Principal',
    prompt: 'Why is `.NET 9 HybridCache` preferred over naive `IDistributedCache` get-then-set code on high-traffic endpoints?',
    options: [
      'It stores cached values directly inside the client browser',
      'It layers L1 in-memory + L2 distributed cache, coalesces concurrent cache misses into a single backend query (stampede protection), and supports tag-based invalidation',
      'It eliminates all network latency by disabling serialization',
      'It automatically writes SQL migrations',
    ],
    correctIndex: 1,
    explanation: 'HybridCache prevents cache stampedes via single-flight coalescing while minimizing allocations and Redis hops.',
  },
];
