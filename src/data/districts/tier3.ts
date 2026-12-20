import { DistrictDefinition } from '../../types/game';

export const TIER_3_DISTRICTS: DistrictDefinition[] = [
  {
    id: 'clr-gc-island',
    order: 8,
    tier: 3,
    name: 'CLR Stack & GC Island',
    subtitle: 'Gen 0/1/2, LOH, Mark-Sweep & IDisposable',
    accentColor: '#F43F5E',
    position: [-11.4, 3.5, -7.0],
    prerequisites: ['design-patterns'],
    summary:
      'Tour the Generational Garbage Collector: watch objects survive Gen 0 -> Gen 1 -> Gen 2, see why >= 85 KB hits the Large Object Heap (LOH), and release unmanaged handles with `using`.',
    memoryPalaceAnchor:
      'Picture three rising Heap terraces beside the Stack Tower: an emerald-scanning GC Drone sweeps dead gray cubes off Gen 0 in microseconds and promotes survivors up to Gen 1 & Gen 2!',
    simulatorCode: `void HandleRequest() {
  var temp = new byte[1024];        // Gen 0 (short-lived)
  var big = new byte[100_000];      // LOH (>= 85,000 bytes!)
  using var file = File.OpenRead("a.bin"); // Unmanaged handle

  // Request ends -> 'temp' unreferenced!
  // GC Gen 0 runs -> sweeps 'temp', compacts survivors
  // 'using' deterministically calls file.Dispose()!
}`,
    simulatorSteps: [
      {
        id: 'gc-1',
        title: 'Gen 0 Fast Bump Allocation',
        activeLines: [2],
        narrative:
          'Small new objects land in **Gen 0** via a simple pointer bump — almost as fast as Stack allocation! The Generational Hypothesis: most objects die young (e.g., per HTTP request).',
        memoryInspector: [
          { label: 'Gen 0', value: 'temp (1 KB) allocated', tone: 'cyan' },
          { label: 'Alloc Speed', value: 'O(1) pointer bump', tone: 'emerald' },
        ],
        visualCue: 'gc-alloc-gen0',
      },
      {
        id: 'gc-2',
        title: 'Large Object Heap (>= 85,000 Bytes)',
        activeLines: [3],
        narrative:
          'Objects >= 85,000 bytes go straight to the **LOH** (collected only on expensive Gen 2 sweeps and not compacted by default, risking fragmentation). Use `ArrayPool<byte>` for big buffers!',
        memoryInspector: [
          { label: 'LOH Threshold', value: '>= 85,000 bytes', tone: 'rose' },
          { label: 'big (100 KB)', value: 'Allocated directly on LOH', tone: 'amber' },
        ],
        visualCue: 'gc-loh',
      },
      {
        id: 'gc-3',
        title: 'GC Drone: Mark, Sweep & Promote',
        activeLines: [6, 7],
        narrative:
          'The GC traces live roots from Stack frames & statics. Unreachable `temp` turns dead gray and is swept; surviving objects compact together and promote from Gen 0 -> Gen 1 -> Gen 2!',
        memoryInspector: [
          { label: 'Swept', value: 'temp reclaimed in <1ms', tone: 'emerald' },
          { label: 'Survivors', value: 'Promoted Gen 0 -> Gen 1', tone: 'purple' },
        ],
        visualCue: 'gc-sweep',
      },
      {
        id: 'gc-4',
        title: 'Deterministic Cleanup with `using`',
        activeLines: [4, 8],
        narrative:
          'The GC only knows about managed RAM — NOT OS file handles or DB sockets! `using var file` compiles to a `try/finally { file.Dispose(); }` guaranteeing instant release.',
        memoryInspector: [
          { label: 'Unmanaged Handle', value: 'Closed deterministically', tone: 'emerald' },
          { label: 'Finalizer Queue', value: 'Bypassed via GC.SuppressFinalize', tone: 'cyan' },
        ],
        visualCue: 'gc-dispose',
      },
    ],
    missions: [
      {
        id: 'gc-m1',
        kind: 'predict',
        title: 'Why Are Gen 2 Collections Expensive?',
        prompt: 'What happens during a full Gen 2 Garbage Collection?',
        code: `// High LOH churn + static cache holding old objects
// triggers frequent Gen 2 collections!`,
        options: [
          'Only Gen 2 is scanned; Gen 0 and Gen 1 are skipped',
          'A full GC scans Gen 0, Gen 1, Gen 2, AND the Large Object Heap (LOH), causing longer pauses',
          'It deletes all static variables to free RAM',
          'It runs only when the process exits',
        ],
        correctIndex: 1,
        explanation:
          'Gen 2 is a full GC covering all generations plus the LOH. Keeping objects short-lived (die in Gen 0) or pooling large buffers avoids painful Gen 2 pauses!',
        xp: 150,
      },
      {
        id: 'gc-m2',
        kind: 'bug-fix',
        title: 'Plug an Unmanaged File Handle Leak',
        prompt:
          'Click the line that can leak an OS file handle when `Parse()` throws an exception.',
        codeLines: [
          'string ReadHeader(string path) {',
          '  var reader = new StreamReader(path);',
          '  var line = Parse(reader.ReadLine());',
          '  reader.Dispose();',
          '  return line;',
          '}',
        ],
        bugLineIndex: 1,
        fixes: [
          {
            code: '  using var reader = new StreamReader(path);',
            label: 'Add `using` declaration (compiles to `try / finally Dispose()`)',
            isCorrect: true,
          },
          {
            code: '  var reader = new StreamReader(path); GC.Collect();',
            label: 'Call `GC.Collect()` right after opening',
            isCorrect: false,
          },
          {
            code: '  WeakReference<StreamReader> reader = new(new StreamReader(path));',
            label: 'Wrap `StreamReader` in a `WeakReference`',
            isCorrect: false,
          },
        ],
        explanation:
          'If `Parse()` throws on line 3, manual `reader.Dispose()` on line 4 is skipped! `using var` wraps the scope in `try/finally` so `Dispose()` always runs.',
        xp: 150,
      },
      {
        id: 'gc-m3',
        kind: 'wire-order',
        title: 'Trace an Object’s GC Lifecycle',
        prompt: 'Order the phases of how a long-lived cache object travels through the Managed Heap.',
        items: [
          { id: 'gen0', label: 'Allocated in Gen 0', detail: 'Fast pointer-bump allocation' },
          { id: 'mark', label: 'Root Trace (Mark)', detail: 'GC verifies object is reachable from a root' },
          { id: 'gen1', label: 'Promoted to Gen 1', detail: 'Survives first Gen 0 sweep' },
          { id: 'gen2', label: 'Promoted to Gen 2', detail: 'Survives Gen 1 -> long-lived terrace' },
        ],
        correctOrder: ['gen0', 'mark', 'gen1', 'gen2'],
        explanation:
          'Small objects always start in Gen 0; surviving root-traced collections promotes them from Gen 0 -> Gen 1 -> Gen 2.',
        xp: 140,
      },
    ],
    recallCards: [
      {
        id: 'gc-r1',
        districtId: 'clr-gc-island',
        question: 'At what size does an object go straight to the Large Object Heap (LOH)?',
        answer:
          '85,000 bytes (85 KB) or larger. LOH objects are only collected during full Gen 2 collections, so pool large arrays with `ArrayPool<T>.Shared`!',
        memoryHook: 'CLR Island: Anything >= 85 KB is too heavy for Gen 0 and gets airlifted straight to the LOH.',
      },
      {
        id: 'gc-r2',
        districtId: 'clr-gc-island',
        question: 'Can you still have a "memory leak" in garbage-collected .NET?',
        answer:
          'Yes! Anything still reachable from a GC root (static collections, unsubscribed events on long-lived publishers, unbounded caches, unclosed timers) can never be collected.',
        memoryHook: 'The GC drone cannot sweep any cube still chained by a glowing root tether!',
      },
    ],
    codex: [
      {
        heading: 'Generational GC Quick Facts',
        bullets: [
          '**Gen 0:** Very frequent, sub-millisecond sweeps. Ideal place for temporary request objects to die.',
          '**Gen 1:** Short buffer between Gen 0 and Gen 2.',
          '**Gen 2 + LOH (>= 85 KB):** Full GC. Minimize LOH allocations via `ArrayPool<T>`.',
          'Never call `GC.Collect()` in production code — it ruins the GC’s adaptive self-tuning!',
        ],
      },
    ],
  },

  {
    id: 'concurrency-foundry',
    order: 9,
    tier: 3,
    name: 'Concurrency & Channels Foundry',
    subtitle: 'Locks, SemaphoreSlim, Interlocked & Channels',
    accentColor: '#FB923C',
    position: [-5.5, 3.9, -9.2],
    prerequisites: ['clr-gc-island'],
    summary:
      'Prevent silent data races with `Interlocked`, `.NET 9 System.Threading.Lock`, async-safe `SemaphoreSlim`, and build backpressure producer/consumer pipelines with `System.Threading.Channels`.',
    memoryPalaceAnchor:
      'Imagine two glowing thread tracks converging on an orange Lock Gate — while beside it, a bounded `Channel<T>` glass tube smoothly throttles fast producers when consumers fall behind!',
    simulatorCode: `private readonly Lock _gate = new(); // .NET 9+ Lock
private readonly SemaphoreSlim _asyncGate = new(1, 1);
private readonly Channel<Job> _ch =
  Channel.CreateBounded<Job>(new BoundedChannelOptions(3));

// Producer -> bounded backpressure -> Consumer:
await _ch.Writer.WriteAsync(job, ct);
await foreach (var j in _ch.Reader.ReadAllAsync(ct))
  await ProcessAsync(j, ct);`,
    simulatorSteps: [
      {
        id: 'con-1',
        title: 'Race Condition on Shared State',
        activeLines: [1],
        narrative:
          'Even `count++` is 3 CPU instructions (read, add, write)! Two threads running `count++` simultaneously overwrite each other. Fix simple counters with `Interlocked.Increment(ref count)`.',
        memoryInspector: [
          { label: 'Unsafe `count++`', value: 'Lost updates under contention', tone: 'rose' },
          { label: 'Atomic Fix', value: 'Interlocked.Increment', tone: 'emerald' },
        ],
        visualCue: 'con-race',
      },
      {
        id: 'con-2',
        title: 'Sync Lock vs. Async SemaphoreSlim',
        activeLines: [1, 2],
        narrative:
          'You CANNOT `await` inside a `lock (_gate)` block (compile error — thread affinity!). For sync critical sections use `.NET 9 Lock`; for async mutual exclusion use `await _asyncGate.WaitAsync(ct)` + `try/finally Release()`.',
        memoryInspector: [
          { label: 'Sync Gate', value: 'System.Threading.Lock (.NET 9+)', tone: 'amber' },
          { label: 'Async Gate', value: 'SemaphoreSlim(1, 1)', tone: 'cyan' },
        ],
        visualCue: 'con-lock',
      },
      {
        id: 'con-3',
        title: 'Bounded Channel<T> Producer-Consumer',
        activeLines: [3, 4, 7],
        narrative:
          '`Channel.CreateBounded<Job>(3)` is a high-performance, lock-free-friendly async queue. When the 3 slots fill up, `WriteAsync` asynchronously pauses the producer (backpressure) instead of blowing up RAM!',
        memoryInspector: [
          { label: 'Channel Buffer', value: '3 / 3 FULL -> Backpressure', tone: 'amber' },
          { label: 'RAM Safety', value: 'Bounded memory footprint', tone: 'emerald' },
        ],
        visualCue: 'con-channel',
      },
      {
        id: 'con-4',
        title: 'Async Streaming Consumer',
        activeLines: [8, 9],
        narrative:
          'The background consumer drains jobs cleanly via `await foreach (var j in _ch.Reader.ReadAllAsync(ct))` until the writer calls `_ch.Writer.Complete()`.',
        memoryInspector: [
          { label: 'Consumer', value: 'ReadAllAsync(ct) draining', tone: 'emerald' },
          { label: 'Thread Waste', value: '0 busy-wait spinning', tone: 'cyan' },
        ],
        visualCue: 'con-drain',
      },
    ],
    missions: [
      {
        id: 'con-m1',
        kind: 'predict',
        title: 'Why Can’t You `await` Inside `lock`?',
        prompt:
          'Why does C# forbid `await` inside a `lock (obj) { ... }` statement?',
        code: `lock (_sync) {
  await SaveToDatabaseAsync(); // CS1996 Compile Error!
}`,
        options: [
          'Locks only work on value types',
          'A `lock` is owned by a specific OS thread, but `await` may resume on a DIFFERENT ThreadPool thread (and holding a lock across slow I/O starves threads)',
          '`await` automatically acquires a global lock anyway',
          'Because `lock` is deprecated in .NET 8',
        ],
        correctIndex: 1,
        explanation:
          'Monitors/`Lock` have thread affinity: the thread that enters must exit. Because `await` can resume on another ThreadPool thread, use `SemaphoreSlim(1, 1)` for async synchronization.',
        xp: 150,
      },
      {
        id: 'con-m2',
        kind: 'fill-blank',
        title: 'Atomic Counter & Async Gate',
        prompt: 'Make the counter thread-safe without a lock, and safely release the async semaphore.',
        codeTemplate: `{{0}}.Increment(ref _processedCount);

await _sem.WaitAsync(ct);
try {
  await UpdateSharedFileAsync(ct);
} {{1}} {
  _sem.Release();
}`,
        blanks: [
          { answer: 'Interlocked', hint: 'CPU-level atomic operations class' },
          { answer: 'finally', hint: 'Guarantees Release() runs even if an exception occurs' },
        ],
        tokenBank: ['Interlocked', 'Monitor', 'finally', 'catch', 'using', 'volatile'],
        explanation:
          '`Interlocked.Increment` executes a lock-free atomic CPU instruction; `finally { _sem.Release(); }` prevents permanent deadlocks if an exception is thrown.',
        xp: 150,
      },
      {
        id: 'con-m3',
        kind: 'bug-fix',
        title: 'Prevent Unbounded Queue OOM Crash',
        prompt:
          'Click the line that can exhaust server RAM if incoming telemetry arrives faster than the DB consumer can save it.',
        codeLines: [
          'var channel = Channel.CreateUnbounded<MetricEvent>();',
          'async Task EnqueueAsync(MetricEvent e, CancellationToken ct) {',
          '  await channel.Writer.WriteAsync(e, ct);',
          '}',
        ],
        bugLineIndex: 0,
        fixes: [
          {
            code: 'var channel = Channel.CreateBounded<MetricEvent>(new BoundedChannelOptions(1000) { FullMode = BoundedChannelFullMode.Wait });',
            label: 'Use `CreateBounded` with backpressure (`Wait` or `DropOldest`)',
            isCorrect: true,
          },
          {
            code: 'var channel = new Queue<MetricEvent>();',
            label: 'Switch to a non-thread-safe `Queue<T>`',
            isCorrect: false,
          },
          {
            code: 'var channel = new List<MetricEvent>();',
            label: 'Store events in a `List<T>`',
            isCorrect: false,
          },
        ],
        explanation:
          'An unbounded channel grows without limit under traffic spikes, causing `OutOfMemoryException`. Bounded channels apply backpressure (`Wait`) or controlled shedding (`DropOldest`).',
        xp: 150,
      },
    ],
    recallCards: [
      {
        id: 'con-r1',
        districtId: 'concurrency-foundry',
        question: 'When should you use `Interlocked`, `Lock`, `SemaphoreSlim`, and `Channel<T>`?',
        answer:
          '`Interlocked`: single numeric/ref atomic updates. `Lock` (.NET 9+): tiny synchronous critical sections. `SemaphoreSlim`: async mutual exclusion / throttling. `Channel<T>`: async producer-consumer queues.',
        memoryHook: 'Concurrency Foundry: Atomics for counters, Lock for sync gates, Semaphore for async, Channel for pipes!',
      },
      {
        id: 'con-r2',
        districtId: 'concurrency-foundry',
        question: 'How do you prevent a classic two-lock AB/BA deadlock?',
        answer:
          'Always acquire locks in a consistent global order (e.g., always lock A before B, never B before A), keep lock scopes tiny, and avoid invoking external callbacks while holding a lock.',
        memoryHook: 'One-way traffic signs on both lock gates guarantee two trains never meet head-on.',
      },
    ],
    codex: [
      {
        heading: 'Thread-Safety Toolkit',
        bullets: [
          '`.NET 9+` introduces `System.Threading.Lock` — faster and cleaner than `lock (new object())`.',
          '`ConcurrentDictionary<K,V>`: note that `GetOrAdd(key, factory)` may invoke `factory` more than once under race conditions (wrap in `Lazy<T>` if strictly-once is needed).',
          'Prefer `System.Threading.Channels` over legacy `BlockingCollection<T>` in async .NET apps.',
        ],
      },
    ],
  },

  {
    id: 'aspnet-gateway',
    order: 10,
    tier: 3,
    name: 'ASP.NET Core Gateway',
    subtitle: 'Middleware Pipeline, HttpClientFactory & Options',
    accentColor: '#14B8A6',
    position: [0.5, 4.1, -9.8],
    prerequisites: ['concurrency-foundry'],
    summary:
      'Navigate the concentric Russian-doll Middleware pipeline, avoid socket exhaustion with `IHttpClientFactory`, and reload config live with `IOptionsMonitor<T>`.',
    memoryPalaceAnchor:
      'Watch an HTTP capsule fly through concentric teal Middleware rings — Exception -> Routing -> Auth -> Endpoint — and short-circuit right back out if Auth flashes 401!',
    simulatorCode: `app.UseExceptionHandler("/error"); // Ring 1 (Outermost)
app.UseAuthentication();           // Ring 2 (Who are you?)
app.UseAuthorization();            // Ring 3 (Allowed?)

app.MapGet("/orders/{id}", async (
  int id,
  IHttpClientFactory http,         // Pooled sockets!
  IOptionsMonitor<FeatureOpts> opt // Live config reload
) => Results.Ok(await FetchAsync(http, opt.CurrentValue)));`,
    simulatorSteps: [
      {
        id: 'asp-1',
        title: 'Outer Ring: Exception Handler',
        activeLines: [1],
        narrative:
          'Middleware runs in registration order like nested Russian dolls! Placing `UseExceptionHandler` FIRST ensures it wraps and catches unhandled exceptions from every inner ring.',
        memoryInspector: [
          { label: 'Ring 1', value: 'ExceptionHandler (wraps all)', tone: 'cyan' },
          { label: 'Flow', value: 'Request entering pipeline ->', tone: 'emerald' },
        ],
        visualCue: 'asp-outer',
      },
      {
        id: 'asp-2',
        title: 'AuthN -> AuthZ & Short-Circuiting',
        activeLines: [2, 3],
        narrative:
          '`UseAuthentication` validates the JWT/cookie and populates `HttpContext.User`; `UseAuthorization` checks policies. If unauthorized, it **short-circuits** immediately with `401/403` without ever reaching the endpoint!',
        memoryInspector: [
          { label: 'Order Rule', value: 'AuthN MUST precede AuthZ', tone: 'amber' },
          { label: 'Short-Circuit', value: '401 stops before Endpoint', tone: 'rose' },
        ],
        visualCue: 'asp-shortcircuit',
      },
      {
        id: 'asp-3',
        title: 'Minimal API + IHttpClientFactory Pool',
        activeLines: [5, 7],
        narrative:
          'Never `new HttpClient()` per request — sockets stay stuck in `TIME_WAIT` causing **socket exhaustion**! `IHttpClientFactory` pools `HttpMessageHandler`s and rotates them for DNS updates.',
        memoryInspector: [
          { label: 'Socket Pool', value: 'Pooled & DNS-refreshed', tone: 'emerald' },
          { label: 'Anti-Pattern', value: 'Avoid `using new HttpClient()`', tone: 'rose' },
        ],
        visualCue: 'asp-httpclient',
      },
      {
        id: 'asp-4',
        title: 'Options Pattern Live Reload',
        activeLines: [8],
        narrative:
          '`IOptions<T>` reads config once at startup; `IOptionsSnapshot<T>` reloads per request (Scoped); `IOptionsMonitor<T>` works in Singletons and reacts live whenever `appsettings.json` changes!',
        memoryInspector: [
          { label: 'IOptions<T>', value: 'Singleton, static snapshot', tone: 'purple' },
          { label: 'IOptionsMonitor<T>', value: 'Singleton, live reload!', tone: 'emerald' },
        ],
        visualCue: 'asp-options',
      },
    ],
    missions: [
      {
        id: 'asp-m1',
        kind: 'wire-order',
        title: 'Wire a Secure ASP.NET Middleware Pipeline',
        prompt:
          'Put these middleware rings in the correct execution order from outermost to innermost.',
        items: [
          { id: 'exc', label: 'app.UseExceptionHandler()', detail: 'Catches errors from everything inside' },
          { id: 'authn', label: 'app.UseAuthentication()', detail: 'Identifies who the caller is' },
          { id: 'authz', label: 'app.UseAuthorization()', detail: 'Enforces roles & policies' },
          { id: 'endpoint', label: 'app.MapGet("/api/...", ...)', detail: 'Executes the Minimal API handler' },
        ],
        correctOrder: ['exc', 'authn', 'authz', 'endpoint'],
        explanation:
          'Exception handling goes outermost to guard everything; Authentication must populate `User` before Authorization checks policies; Endpoints run innermost.',
        xp: 150,
      },
      {
        id: 'asp-m2',
        kind: 'bug-fix',
        title: 'Fix Socket Exhaustion in Production',
        prompt: 'Click the line that causes TCP port exhaustion (`SocketException`) under heavy load.',
        codeLines: [
          'app.MapGet("/weather", async (CancellationToken ct) => {',
          '  using var client = new HttpClient();',
          '  var data = await client.GetStringAsync("https://api.weather.test", ct);',
          '  return Results.Ok(data);',
          '});',
        ],
        bugLineIndex: 1,
        fixes: [
          {
            code: '  var client = httpClientFactory.CreateClient("weather");',
            label: 'Inject `IHttpClientFactory` (or a Typed Client) to reuse pooled handlers',
            isCorrect: true,
          },
          {
            code: '  var client = new HttpClient(); // omit using',
            label: 'Remove `using` so it doesn’t dispose',
            isCorrect: false,
          },
          {
            code: '  using var client = new WebClient();',
            label: 'Use legacy `WebClient` instead',
            isCorrect: false,
          },
        ],
        explanation:
          'Disposing a new `HttpClient` per request leaves TCP sockets in `TIME_WAIT` for ~240s until ports run out. `IHttpClientFactory` pools handlers cleanly and respects DNS TTL.',
        xp: 150,
      },
      {
        id: 'asp-m3',
        kind: 'predict',
        title: 'Pick the Right Options Interface',
        prompt:
          'A `Singleton` background worker needs to read updated feature-flag values immediately whenever `appsettings.json` changes on disk without restarting. Which interface should it inject?',
        code: `public class FeatureWatcher(???<FeatureFlags> flags) { ... }`,
        options: [
          'IOptions<FeatureFlags>',
          'IOptionsSnapshot<FeatureFlags>',
          'IOptionsMonitor<FeatureFlags>',
          'IConfigurationBuilder',
        ],
        correctIndex: 2,
        explanation:
          '`IOptions<T>` never reloads; `IOptionsSnapshot<T>` is Scoped (cannot be injected into a Singleton!). `IOptionsMonitor<T>` is a Singleton that tracks live changes via `.CurrentValue`.',
        xp: 150,
      },
    ],
    recallCards: [
      {
        id: 'asp-r1',
        districtId: 'aspnet-gateway',
        question: 'Why does `using var client = new HttpClient()` inside a controller cause production outages?',
        answer:
          'Each disposed `HttpClient` closes its socket into OS `TIME_WAIT` state. Under high RPS, the server exhausts all ephemeral TCP ports (`SocketException`). Use `IHttpClientFactory`!',
        memoryHook: 'ASP.NET Gateway: Pooling client lanes prevents a 240-second traffic jam of zombie sockets.',
      },
      {
        id: 'asp-r2',
        districtId: 'aspnet-gateway',
        question: 'What happens if `UseAuthorization()` is registered BEFORE `UseAuthentication()`?',
        answer:
          'Every `[Authorize]` endpoint fails with 401 because `HttpContext.User` hasn’t been parsed from the token/cookie yet!',
        memoryHook: 'Check their ID badge (`Authentication`) BEFORE checking the VIP guest list (`Authorization`).',
      },
    ],
    codex: [
      {
        heading: 'Options Pattern Matrix',
        bullets: [
          '`IOptions<T>`: Singleton, reads once at startup (fastest, no reload).',
          '`IOptionsSnapshot<T>`: Scoped, recomputes once per HTTP request.',
          '`IOptionsMonitor<T>`: Singleton, exposes live `.CurrentValue` + `OnChange(...)` callback.',
        ],
      },
    ],
  },

  {
    id: 'efcore-vault',
    order: 11,
    tier: 3,
    name: 'EF Core Data Vault',
    subtitle: 'Change Tracker, N+1 Trap & AsNoTracking',
    accentColor: '#3B82F6',
    position: [6.4, 3.9, -8.9],
    prerequisites: ['aspnet-gateway'],
    summary:
      'Peer inside EF Core’s Change Tracker state machine, banish the N+1 query storm with `.Include()` & projections, and accelerate read-only endpoints with `.AsNoTracking()`.',
    memoryPalaceAnchor:
      'Picture the blue SQL Data Vault: a Change Tracker matrix stamps every loaded entity with snapshot armor — turn on `AsNoTracking()` to glide past it for 2x faster read-only queries!',
    simulatorCode: `// Fast read-only query: 1 SQL query, zero tracker overhead!
var summary = await db.Orders
  .AsNoTracking()
  .Where(o => o.Status == "Open")
  .Select(o => new OrderDto(o.Id, o.Items.Count))
  .ToListAsync(ct);

// Write flow: Tracked entity -> Modified -> SaveChangesAsync()
var order = await db.Orders.FindAsync([id], ct);
order!.Status = "Shipped"; // Tracker marks Modified
await db.SaveChangesAsync(ct);`,
    simulatorSteps: [
      {
        id: 'ef-1',
        title: 'N+1 Query Storm vs. Single Projection',
        activeLines: [2, 5, 6],
        narrative:
          'Looping over 100 orders and accessing lazy-loaded `o.Items` fires **101 separate SQL round-trips**! Using `.Select(...)` translates everything into a single crisp SQL `JOIN / COUNT` query.',
        memoryInspector: [
          { label: 'SQL Round-Trips', value: '1 query (NOT 101!)', tone: 'emerald' },
          { label: 'Columns Fetched', value: 'Only Id + ItemCount', tone: 'cyan' },
        ],
        visualCue: 'ef-single-query',
      },
      {
        id: 'ef-2',
        title: 'Skip the Change Tracker with AsNoTracking()',
        activeLines: [3],
        narrative:
          'By default, EF Core snapshots every loaded entity in RAM to detect later edits. On read-only GET endpoints, `.AsNoTracking()` skips snapshot creation — cutting memory and CPU dramatically!',
        memoryInspector: [
          { label: 'Change Tracker', value: 'Bypassed (0 snapshots)', tone: 'emerald' },
          { label: 'Read Speed', value: 'Up to 2x faster + less GC', tone: 'cyan' },
        ],
        visualCue: 'ef-notracking',
      },
      {
        id: 'ef-3',
        title: 'Tracked State Machine & SaveChangesAsync',
        activeLines: [9, 10, 11],
        narrative:
          '`FindAsync` loads `order` as `Unchanged`. Changing `order.Status = "Shipped"` flips its state to `Modified`, so `SaveChangesAsync()` emits a targeted `UPDATE Orders SET Status = @p0 WHERE Id = @p1`!',
        memoryInspector: [
          { label: 'Entity State', value: 'Unchanged -> Modified', tone: 'amber' },
          { label: 'Generated SQL', value: 'Targeted 1-column UPDATE', tone: 'purple' },
        ],
        visualCue: 'ef-track-save',
      },
    ],
    missions: [
      {
        id: 'ef-m1',
        kind: 'predict',
        title: 'Count the SQL Queries (N+1 Trap)',
        prompt:
          'Assuming `orders` has 50 rows and lazy loading is enabled, how many SQL queries does this loop execute?',
        code: `var orders = await db.Orders.ToListAsync(); // Query #1
foreach (var o in orders) {
  Console.WriteLine(o.Customer.Name); // Lazy loads Customer!
}`,
        options: ['1 query', '2 queries', '51 queries (1 + 50)', '50 queries'],
        correctIndex: 2,
        explanation:
          '1 query fetches the 50 orders, and then each iteration fires a separate `SELECT` for `o.Customer` — 51 round-trips! Fix with `.Include(o => o.Customer)` or `.Select(o => o.Customer.Name)`.',
        xp: 150,
      },
      {
        id: 'ef-m2',
        kind: 'bug-fix',
        title: 'Stop Pulling the Whole Table Into RAM',
        prompt:
          'Click the line that forces EF Core to download all 2,000,000 rows into server memory before filtering.',
        codeLines: [
          'public async Task<List<User>> GetAdminsAsync(AppDbContext db) {',
          '  var users = await db.Users.ToListAsync();',
          '  return users.Where(u => u.IsAdmin).ToList();',
          '}',
        ],
        bugLineIndex: 1,
        fixes: [
          {
            code: '  return await db.Users.AsNoTracking().Where(u => u.IsAdmin).ToListAsync();',
            label: 'Put `.Where(...)` BEFORE `.ToListAsync()` so SQL filters on the DB server',
            isCorrect: true,
          },
          {
            code: '  var users = db.Users.AsEnumerable().ToList();',
            label: 'Use `.AsEnumerable()` before `.ToList()`',
            isCorrect: false,
          },
          {
            code: '  var users = await db.Users.Include(u => u.Roles).ToListAsync();',
            label: 'Add `.Include(u => u.Roles)` before `.ToListAsync()`',
            isCorrect: false,
          },
        ],
        explanation:
          'Calling `.ToListAsync()` executes the SQL query immediately (`SELECT * FROM Users`). Always chain `.Where()` on the `IQueryable` first so SQL runs `WHERE IsAdmin = 1`!',
        xp: 150,
      },
      {
        id: 'ef-m3',
        kind: 'fill-blank',
        title: 'Fast Bulk Update Without Loading Entities',
        prompt:
          'Use EF Core 7+’s zero-tracking bulk SQL update to deactivate old users in a single `UPDATE` statement without loading them into RAM.',
        codeTemplate: `await db.Users
  .Where(u => u.LastLogin < cutoff)
  .{{0}}(s => s.SetProperty(u => u.IsActive, false));

// And for read-only lists:
var list = await db.Users.{{1}}().ToListAsync();`,
        blanks: [
          { answer: 'ExecuteUpdateAsync', hint: 'EF Core 7+ direct SQL UPDATE method' },
          { answer: 'AsNoTracking', hint: 'Skips Change Tracker snapshots' },
        ],
        tokenBank: [
          'ExecuteUpdateAsync',
          'SaveChangesAsync',
          'AsNoTracking',
          'UpdateRange',
          'AsTracking',
          'FromSqlRaw',
        ],
        explanation:
          '`ExecuteUpdateAsync` / `ExecuteDeleteAsync` translate directly to a single SQL statement without loading or tracking a single row!',
        xp: 160,
      },
    ],
    recallCards: [
      {
        id: 'ef-r1',
        districtId: 'efcore-vault',
        question: 'When should you add `.AsNoTracking()` to an EF Core query?',
        answer:
          'On read-only queries (like GET APIs or reports) where you won’t modify and save the returned entities back via `SaveChangesAsync()`.',
        memoryHook: 'EF Core Vault: Don’t strap Change-Tracker armor onto read-only entities that are heading straight out the door.',
      },
      {
        id: 'ef-r2',
        districtId: 'efcore-vault',
        question: 'Why is `.Select(o => new Dto(...))` often even better than `.Include(...)`?',
        answer:
          'Projecting with `.Select` fetches ONLY the columns you need (avoiding giant `SELECT *` Cartesian explosions) AND automatically skips Change Tracker overhead for DTOs.',
        memoryHook: 'Only pull the exact jewels you need from the Vault instead of hauling out the whole treasure chest.',
      },
    ],
    codex: [
      {
        heading: 'EF Core Performance Checklist',
        bullets: [
          'Use `.AsNoTracking()` on read-only entity queries.',
          'Project into DTOs with `.Select(...)` instead of fetching entire entity graphs.',
          'Watch out for N+1 queries; use `.AsSplitQuery()` when multiple `.Include()` collections cause Cartesian explosion.',
          'Use `ExecuteUpdateAsync` / `ExecuteDeleteAsync` for set-based bulk updates.',
        ],
      },
    ],
  },

  {
    id: 'zero-alloc-express',
    order: 12,
    tier: 3,
    name: 'Zero-Alloc Express',
    subtitle: 'Span<T>, Memory<T>, ArrayPool & Native AOT',
    accentColor: '#84CC16',
    position: [12.0, 3.6, -6.4],
    prerequisites: ['efcore-vault'],
    summary:
      'Unlock top-tier .NET performance: slice strings and byte buffers in-place with `Span<T>` at 0 bytes allocated, rent buffers via `ArrayPool<T>`, and ship instant-start binaries with Native AOT.',
    memoryPalaceAnchor:
      'Watch the lime-green Zero-Alloc Express train glide a sliding `Span<T>` window across a single memory rail — slicing substrings at 0 bytes allocated while the GC Drone sleeps!',
    simulatorCode: `// Old: "ORD-2026-99".Split('-') -> allocates 4 Heap objects!
// New: Zero-allocation Span<char> slicing on the Stack:
ReadOnlySpan<char> code = "ORD-2026-99".AsSpan();
ReadOnlySpan<char> year = code.Slice(4, 4); // 0 B alloc!
int parsed = int.Parse(year);               // 0 B alloc!

// Need to cross an \`await\`? Use Memory<T> (Heap-safe)!
// Deploy with <PublishAot>true</PublishAot> -> Native AOT!`,
    simulatorSteps: [
      {
        id: 'za-1',
        title: 'The Hidden Cost of string.Split()',
        activeLines: [1],
        narrative:
          'Every `Substring()` or `Split()` allocates brand-new `string` objects and a `string[]` array on the Managed Heap. At 50,000 req/sec, that floods Gen 0!',
        memoryInspector: [
          { label: 'string.Split', value: '~144 bytes Heap / call', tone: 'rose' },
          { label: 'GC Pressure', value: 'High Gen 0 churn', tone: 'rose' },
        ],
        visualCue: 'za-alloc-bad',
      },
      {
        id: 'za-2',
        title: 'Stack-Only Sliding Window: Span<T>',
        activeLines: [3, 4, 5],
        narrative:
          '`ReadOnlySpan<char>` is a `ref struct` holding just `(pointer, length)` on the Stack! `.Slice(4, 4)` moves the window over the *existing* memory — **0 bytes allocated**, and `int.Parse(ReadOnlySpan<char>)` parses straight from the slice!',
        memoryInspector: [
          { label: 'Heap Allocated', value: '0 bytes!', tone: 'emerald' },
          { label: 'Window', value: 'ptr+4, len=4 ("2026")', tone: 'cyan' },
        ],
        visualCue: 'za-span-slice',
      },
      {
        id: 'za-3',
        title: 'Why Span<T> Can’t Cross `await` (Use Memory<T>)',
        activeLines: [7],
        narrative:
          'Because `Span<T>` is a `ref struct` pinned to the Stack, it cannot live inside an `async` state-machine Heap object. Pass `Memory<T>` across `await`, then call `.Span` inside sync helpers!',
        memoryInspector: [
          { label: 'Span<T>', value: 'ref struct (Stack-only, fastest)', tone: 'cyan' },
          { label: 'Memory<T>', value: 'Normal struct (async-safe)', tone: 'purple' },
        ],
        visualCue: 'za-memory-async',
      },
      {
        id: 'za-4',
        title: 'JIT vs. Native AOT + Source Generators',
        activeLines: [8],
        narrative:
          'Standard .NET compiles IL via JIT at startup. **Native AOT** (`<PublishAot>true</PublishAot>`) compiles directly to native machine code ahead of time — instant startup, tiny RAM, and zero JIT — paired with Roslyn Source Generators (`[JsonSerializable]`) instead of runtime reflection!',
        memoryInspector: [
          { label: 'Cold Start', value: '< 15ms native binary', tone: 'emerald' },
          { label: 'Reflection', value: 'Replaced by Source Generators', tone: 'amber' },
        ],
        visualCue: 'za-aot',
      },
    ],
    missions: [
      {
        id: 'za-m1',
        kind: 'predict',
        title: 'Span<T> Inside an Async Method',
        prompt:
          'Why does the C# compiler reject holding a `Span<byte>` variable across an `await` boundary?',
        code: `async Task SendAsync(byte[] data) {
  Span<byte> slice = data.AsSpan(0, 16);
  await socket.SendAsync(data); // Cannot keep 'slice' live across await!
}`,
        options: [
          'Because `Span<byte>` is read-only',
          'Because `Span<T>` is a `ref struct` restricted to the Stack, while async state machines are hoisted onto the Heap',
          'Because sockets only accept `string`',
          'Because `Span<T>` requires unsafe pointers',
        ],
        correctIndex: 1,
        explanation:
          'Local variables kept across `await` get boxed into the async state-machine object on the Heap. `ref struct` types like `Span<T>` can never live on the Heap — use `Memory<byte>` across `await`!',
        xp: 160,
      },
      {
        id: 'za-m2',
        kind: 'fill-blank',
        title: 'Zero-Alloc Buffer Rent & Return',
        prompt:
          'Rent a temporary 128 KB buffer from the shared pool to avoid LOH allocations, and return it safely.',
        codeTemplate: `byte[] buf = {{0}}<byte>.Shared.Rent(128_000);
try {
  Process(buf.{{1}}(0, 128_000));
} finally {
  ArrayPool<byte>.Shared.Return(buf);
}`,
        blanks: [
          { answer: 'ArrayPool', hint: 'Built-in pooled array rental class' },
          { answer: 'AsSpan', hint: 'Creates a zero-alloc Span slice of exact requested length' },
        ],
        tokenBank: ['ArrayPool', 'MemoryPool', 'AsSpan', 'ToArray', 'Take', 'Buffer'],
        explanation:
          '`ArrayPool<byte>.Shared.Rent(n)` may return a slightly larger buffer, so always slice to exact length with `.AsSpan(0, n)` and return it in `finally`!',
        xp: 160,
      },
      {
        id: 'za-m3',
        kind: 'bug-fix',
        title: 'Make JSON Serialization Native AOT-Ready',
        prompt:
          'Click the line that relies on runtime reflection (slow startup & breaks Native AOT trimming) and switch to Source-Generated JSON.',
        codeLines: [
          '[JsonSerializable(typeof(OrderDto))]',
          'partial class AppJsonContext : JsonSerializerContext { }',
          'string SerializeOrder(OrderDto dto) {',
          '  return JsonSerializer.Serialize(dto);',
          '}',
        ],
        bugLineIndex: 3,
        fixes: [
          {
            code: '  return JsonSerializer.Serialize(dto, AppJsonContext.Default.OrderDto);',
            label: 'Pass the compile-time generated `AppJsonContext.Default.OrderDto` metadata',
            isCorrect: true,
          },
          {
            code: '  return JsonSerializer.Serialize<object>(dto);',
            label: 'Serialize as `<object>`',
            isCorrect: false,
          },
          {
            code: '  return dto.ToString()!;',
            label: 'Use `dto.ToString()`',
            isCorrect: false,
          },
        ],
        explanation:
          'Passing `AppJsonContext.Default.OrderDto` uses C# code generated at compile time by Roslyn Source Generators — faster, zero reflection, and 100% Native AOT compatible!',
        xp: 170,
      },
    ],
    recallCards: [
      {
        id: 'za-r1',
        districtId: 'zero-alloc-express',
        question: 'When do you choose `Span<T>` vs. `Memory<T>`?',
        answer:
          'Use `Span<T>` in synchronous methods (fastest, Stack-only `ref struct`). Use `Memory<T>` when storing in class fields or passing across `await` boundaries.',
        memoryHook: 'Zero-Alloc Express: `Span<T>` rides the Stack rail; `Memory<T>` carries a passport to cross `await` bridges.',
      },
      {
        id: 'za-r2',
        districtId: 'zero-alloc-express',
        question: 'What is `ValueTask<T>` used for, and what is its biggest footgun?',
        answer:
          '`ValueTask<T>` avoids allocating a `Task<T>` when a method frequently completes synchronously (e.g., cache hit). Footgun: you must NEVER `await` the same `ValueTask<T>` twice!',
        memoryHook: 'A `ValueTask` ticket is single-use — punch it once and never re-await it.',
      },
    ],
    codex: [
      {
        heading: 'High-Performance .NET Pillars',
        bullets: [
          '`ReadOnlySpan<char>` + `Slice`: Parse strings/CSV/headers with **0 bytes allocated**.',
          '`ArrayPool<T>.Shared`: Reuse large buffers to eliminate LOH Gen 2 spikes.',
          '`ValueTask<T>`: Avoid `Task` allocations on hot sync-completion paths (await strictly once!).',
          '**Native AOT + Source Generators:** `[JsonSerializable]`, `[GeneratedRegex]`, `[LoggerMessage]` eliminate reflection for ultra-fast serverless/container cold starts.',
        ],
      },
    ],
  },
];
