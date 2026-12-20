import { DistrictDefinition } from '../../types/game';

export const TIER_2_DISTRICTS: DistrictDefinition[] = [
  {
    id: 'linq-factory',
    order: 4,
    tier: 2,
    name: 'LINQ Factory',
    subtitle: 'Deferred Execution, Streaming & IQueryable',
    accentColor: '#10B981',
    position: [10.8, 1.4, 3.0],
    prerequisites: ['generics-arena'],
    summary:
      'See how LINQ builds lazy iterator pipelines instead of copying intermediate lists, why multiple enumeration hurts, and how `IQueryable<T>` translates expressions into SQL.',
    memoryPalaceAnchor:
      'Picture an emerald conveyor belt that stays completely frozen while you attach `Where` and `Select` stations — items only start streaming one-by-one when `foreach` or `ToList()` pulls the lever!',
    simulatorCode: `var orders = GetOrders(); // 1,000 items

// Query defined — NOTHING runs yet!
var query = orders
  .Where(o => o.Total > 100m)
  .Select(o => o.CustomerId);

// Pulls one item at a time through the pipeline:
var top3 = query.Take(3).ToList();`,
    simulatorSteps: [
      {
        id: 'linq-1',
        title: 'Build Lazy Query Blueprint',
        activeLines: [4, 5, 6],
        narrative:
          'Calling `.Where(...)` and `.Select(...)` does NOT loop over `orders`! It merely chains lightweight iterator objects waiting to be pulled.',
        memoryInspector: [
          { label: 'Items Processed', value: '0 / 1,000 (Deferred!)', tone: 'cyan' },
          { label: 'Intermediate Arrays', value: 'None allocated', tone: 'emerald' },
        ],
        visualCue: 'linq-idle',
      },
      {
        id: 'linq-2',
        title: 'Streaming Filter Gate (Where)',
        activeLines: [5, 9],
        narrative:
          'When `.ToList()` pulls, items flow one-by-one through the `Where` laser gate. Orders <= $100 are dropped immediately without touching `Select`.',
        memoryInspector: [
          { label: 'Pipeline Mode', value: 'Pull-based streaming', tone: 'emerald' },
          { label: 'Filter Gate', value: 'Total > 100m', tone: 'amber' },
        ],
        visualCue: 'linq-filter',
      },
      {
        id: 'linq-3',
        title: 'Projection Press (Select)',
        activeLines: [6, 9],
        narrative:
          'Each surviving item immediately enters `Select` and transforms into `CustomerId`, moving straight toward the terminal collector.',
        memoryInspector: [
          { label: 'Projection', value: 'Order -> CustomerId', tone: 'purple' },
          { label: 'Memory Footprint', value: 'O(1) streaming overhead', tone: 'emerald' },
        ],
        visualCue: 'linq-project',
      },
      {
        id: 'linq-4',
        title: 'Short-Circuit with Take(3) + ToList()',
        activeLines: [9],
        narrative:
          'As soon as 3 matching items reach the bin, `.Take(3)` stops the conveyor! The remaining ~990 items are never even inspected.',
        memoryInspector: [
          { label: 'Short-Circuited', value: 'Stopped after 3 matches', tone: 'emerald' },
          { label: 'Result Count', value: 'List<string>(3)', tone: 'cyan' },
        ],
        visualCue: 'linq-materialize',
      },
    ],
    missions: [
      {
        id: 'linq-m1',
        kind: 'predict',
        title: 'Deferred Execution Surprise',
        prompt: 'What does `results.Count()` print?',
        code: `var nums = new List<int> { 1, 2, 3 };
var evens = nums.Where(n => n % 2 == 0);
nums.Add(4);
nums.Add(6);
Console.WriteLine(evens.Count());`,
        options: ['1', '3', '0', 'Throws InvalidOperationException'],
        correctIndex: 1,
        explanation:
          'Because `Where` uses deferred execution, it doesn’t evaluate until `Count()` runs — by then `nums` contains `{1,2,3,4,6}`, which has 3 even numbers (`2, 4, 6`).',
        xp: 130,
      },
      {
        id: 'linq-m2',
        kind: 'wire-order',
        title: 'Optimize the LINQ Conveyor',
        prompt:
          'Arrange these LINQ operators in the most efficient order to avoid sorting/materializing rejected rows.',
        items: [
          { id: 'where', label: '.Where(x => x.IsActive)', detail: 'Shrinks the stream early' },
          { id: 'orderby', label: '.OrderByDescending(x => x.Score)', detail: 'Sorts only surviving rows' },
          { id: 'take', label: '.Take(10)', detail: 'Caps output to top 10' },
          { id: 'tolist', label: '.ToList()', detail: 'Materializes the final 10 items' },
        ],
        correctOrder: ['where', 'orderby', 'take', 'tolist'],
        explanation:
          'Filter first (`Where`) so `OrderByDescending` sorts far fewer elements, cap with `Take(10)`, and materialize once at the very end (`ToList`).',
        xp: 140,
      },
      {
        id: 'linq-m3',
        kind: 'bug-fix',
        title: 'Eliminate Multiple Enumeration',
        prompt:
          'Click the line that re-runs an expensive database/HTTP `IEnumerable<Order>` query a second time.',
        codeLines: [
          'IEnumerable<Order> pending = FetchPendingOrders();',
          'if (!pending.Any()) return;',
          'foreach (var order in pending) {',
          '  Process(order);',
          '}',
        ],
        bugLineIndex: 0,
        fixes: [
          {
            code: 'List<Order> pending = FetchPendingOrders().ToList();',
            label: 'Materialize once into a `List<Order>` before `Any()` + `foreach`',
            isCorrect: true,
          },
          {
            code: 'var pending = FetchPendingOrders().Where(_ => true);',
            label: 'Append `.Where(_ => true)` to cache it',
            isCorrect: false,
          },
          {
            code: 'IQueryable<Order> pending = FetchPendingOrders().AsQueryable();',
            label: 'Convert to `IQueryable<Order>`',
            isCorrect: false,
          },
        ],
        explanation:
          'Enumerating a deferred `IEnumerable` with `.Any()` and then `foreach` executes the underlying producer twice! Materializing once with `.ToList()` avoids duplicate work.',
        xp: 140,
      },
    ],
    recallCards: [
      {
        id: 'linq-r1',
        districtId: 'linq-factory',
        question: 'What is the fundamental difference between `IEnumerable<T>` and `IQueryable<T>`?',
        answer:
          '`IEnumerable<T>` takes compiled `Func<T,bool>` delegates and filters in-memory in C#. `IQueryable<T>` takes `Expression<Func<T,bool>>` syntax trees so providers like EF Core translate them into SQL!',
        memoryHook: 'LINQ Factory: `IEnumerable` filters on your local conveyor; `IQueryable` mails the blueprint to the database.',
      },
      {
        id: 'linq-r2',
        districtId: 'linq-factory',
        question: 'Which LINQ methods trigger immediate execution vs. deferred execution?',
        answer:
          'Deferred: `Where`, `Select`, `Skip`, `Take`, `OrderBy`. Immediate (terminal): `ToList`, `ToArray`, `Count`, `Any`, `First`, `Single`, `Sum`.',
        memoryHook: 'Terminal operators pull the conveyor lever and fill a concrete bin.',
      },
    ],
    codex: [
      {
        heading: 'Deferred Execution Rules',
        bullets: [
          'Never enumerate an expensive `IEnumerable<T>` twice — materialize once with `.ToList()` or `.ToArray()`.',
          'Prefer `.Any()` over `.Count() > 0` — `.Any()` stops on the very first element!',
          'Avoid calling `.ToList()` before `.Where()` on an EF Core `DbSet<T>` or you pull the entire table into RAM.',
        ],
      },
    ],
  },

  {
    id: 'async-harbor',
    order: 5,
    tier: 2,
    name: 'Async Harbor',
    subtitle: 'State Machines, ThreadPool & Cancellation',
    accentColor: '#38BDF8',
    position: [5.0, 1.8, -0.6],
    prerequisites: ['linq-factory'],
    summary:
      'Visualize why `async`/`await` is about scalability (freeing ThreadPool threads during I/O), not spawning extra threads, plus `Task.WhenAll` and `CancellationToken`.',
    memoryPalaceAnchor:
      'Picture ThreadPool cargo ships sailing into Async Harbor: on `await`, the ship drops its I/O buoy and immediately sails back to serve another HTTP request instead of idling at the dock!',
    simulatorCode: `async Task<Dashboard> LoadAsync(CancellationToken ct) {
  var userTask = api.GetUserAsync(ct);   // Starts I/O #1
  var ordersTask = api.GetOrdersAsync(ct); // Starts I/O #2

  // Thread returns to ThreadPool while NIC waits!
  await Task.WhenAll(userTask, ordersTask);

  return new Dashboard(userTask.Result, ordersTask.Result);
}`,
    simulatorSteps: [
      {
        id: 'async-1',
        title: 'Launch Concurrent I/O Tasks',
        activeLines: [2, 3],
        narrative:
          'Calling both async methods BEFORE awaiting starts both HTTP/DB calls concurrently. No extra CPU threads are spawned — OS I/O completion ports track them.',
        memoryInspector: [
          { label: 'In-Flight I/O', value: '2 concurrent sockets', tone: 'cyan' },
          { label: 'Active Thread', value: 'Worker #4 (dispatching)', tone: 'purple' },
        ],
        visualCue: 'async-dispatch',
      },
      {
        id: 'async-2',
        title: 'Yield ThreadPool Worker on await',
        activeLines: [6],
        narrative:
          'At `await Task.WhenAll(...)`, the compiler-generated state machine saves local variables and **returns Worker #4 to the ThreadPool** so it can serve hundreds of other requests!',
        memoryInspector: [
          { label: 'Worker #4', value: 'FREED -> Serving other users', tone: 'emerald' },
          { label: 'Blocked Threads', value: '0 (Zero starvation!)', tone: 'emerald' },
        ],
        visualCue: 'async-yield',
      },
      {
        id: 'async-3',
        title: 'I/O Completes -> Resume State Machine',
        activeLines: [6, 8],
        narrative:
          'When both network packets arrive, the OS signals completion and any available ThreadPool worker resumes at line 8 — total latency is `max(T1, T2)` instead of `T1 + T2`!',
        memoryInspector: [
          { label: 'Total Wait', value: 'max(120ms, 150ms) = 150ms', tone: 'emerald' },
          { label: 'Resumed On', value: 'Worker #7 (Continuation)', tone: 'cyan' },
        ],
        visualCue: 'async-resume',
      },
      {
        id: 'async-4',
        title: 'Cooperative Cancellation',
        activeLines: [1, 2, 3],
        narrative:
          'Passing `CancellationToken ct` all the way down aborts in-flight DB/HTTP work immediately if the user closes the browser tab, saving server resources.',
        memoryInspector: [
          { label: 'CancellationToken', value: 'Propagated to all I/O', tone: 'amber' },
          { label: 'Cleanup', value: 'Throws OperationCanceledException', tone: 'rose' },
        ],
        visualCue: 'async-cancel',
      },
    ],
    missions: [
      {
        id: 'async-m1',
        kind: 'predict',
        title: 'Sequential vs. Concurrent Latency',
        prompt:
          'If `GetAAsync()` takes 200ms and `GetBAsync()` takes 300ms, how long does this method take?',
        code: `var a = await GetAAsync();
var b = await GetBAsync();
return (a, b);`,
        options: [
          '~300ms (runs in parallel automatically)',
          '~500ms (second call doesn’t start until first finishes)',
          '~200ms',
          '0ms (fire and forget)',
        ],
        correctIndex: 1,
        explanation:
          'Awaiting immediately on line 1 pauses the method until `GetAAsync` finishes before even calling `GetBAsync`. Start both tasks first and use `await Task.WhenAll(...)` for ~300ms!',
        xp: 140,
      },
      {
        id: 'async-m2',
        kind: 'bug-fix',
        title: 'Prevent ThreadPool Starvation & Deadlocks',
        prompt:
          'Click the sync-over-async anti-pattern that blocks a ThreadPool thread and risks classic deadlocks.',
        codeLines: [
          'public async Task<IActionResult> GetProfile(int id, CancellationToken ct) {',
          '  var profile = _repo.GetAsync(id, ct).Result;',
          '  if (profile is null) return NotFound();',
          '  return Ok(profile);',
          '}',
        ],
        bugLineIndex: 1,
        fixes: [
          {
            code: '  var profile = await _repo.GetAsync(id, ct);',
            label: 'Use `await` all the way down (async all the way)',
            isCorrect: true,
          },
          {
            code: '  var profile = _repo.GetAsync(id, ct).GetAwaiter().GetResult();',
            label: 'Replace `.Result` with `.GetAwaiter().GetResult()`',
            isCorrect: false,
          },
          {
            code: '  var profile = Task.Run(() => _repo.GetAsync(id, ct)).Result;',
            label: 'Wrap in `Task.Run(...).Result`',
            isCorrect: false,
          },
        ],
        explanation:
          'Calling `.Result` or `.Wait()` blocks the thread doing nothing while I/O waits, causing ThreadPool starvation under load. Always `await` asynchronously!',
        xp: 150,
      },
      {
        id: 'async-m3',
        kind: 'fill-blank',
        title: 'Avoid `async void` Crash',
        prompt: 'Fix the signature and await both independent tasks concurrently.',
        codeTemplate: `public async {{0}} SyncAllAsync(CancellationToken ct) {
  var t1 = SyncUsersAsync(ct);
  var t2 = SyncBillingAsync(ct);
  await Task.{{1}}(t1, t2);
}`,
        blanks: [
          { answer: 'Task', hint: 'Awaitable return type (never void!)' },
          { answer: 'WhenAll', hint: 'Combinator that awaits every task' },
        ],
        tokenBank: ['Task', 'void', 'WhenAll', 'WaitAll', 'WhenAny', 'Thread'],
        explanation:
          'An unhandled exception in `async void` crashes the entire process! Return `Task` and use non-blocking `Task.WhenAll` (not blocking `Task.WaitAll`).',
        xp: 140,
      },
    ],
    recallCards: [
      {
        id: 'async-r1',
        districtId: 'async-harbor',
        question: 'Does `async`/`await` create a new background thread for I/O calls?',
        answer:
          'No! "There is no thread" during true async I/O. The OS handles the socket/disk wait while the .NET ThreadPool thread is released to serve other work.',
        memoryHook: 'Async Harbor: The ship drops its I/O buoy and sails back to port — zero ships sit idle.',
      },
      {
        id: 'async-r2',
        districtId: 'async-harbor',
        question: 'Why is `async void` dangerous outside top-level UI event handlers?',
        answer:
          'Callers cannot `await` it, and any exception thrown escapes directly onto the `SynchronizationContext`/ThreadPool, crashing the application process.',
        memoryHook: '`async void` is an unmanned ship with no radio — if it hits a rock, the whole harbor sinks.',
      },
      {
        id: 'async-r3',
        districtId: 'async-harbor',
        question: 'When should library code use `.ConfigureAwait(false)`?',
        answer:
          'In general-purpose NuGet libraries that don’t touch UI controls, `.ConfigureAwait(false)` avoids marshaling continuations back to a captured UI `SynchronizationContext`, boosting throughput and reducing deadlock risk.',
        memoryHook: 'Tell the continuation ship: "Dock at ANY free pier, don’t wait for pier #1."',
      },
    ],
    codex: [
      {
        heading: 'Golden Rules of Async .NET',
        bullets: [
          'Async all the way: never block with `.Result`, `.Wait()`, or `Task.WaitAll()`.',
          'Never write `async void` except for UI button click handlers.',
          'Always accept and forward `CancellationToken` on every async API.',
          'Don’t wrap async I/O inside `Task.Run` on ASP.NET Core — it wastes a ThreadPool hop.',
        ],
      },
    ],
  },

  {
    id: 'di-hub',
    order: 6,
    tier: 2,
    name: 'DI Hub',
    subtitle: 'Transient, Scoped, Singleton & Captive Bugs',
    accentColor: '#A855F7',
    position: [-2.2, 2.0, -0.4],
    prerequisites: ['async-harbor'],
    summary:
      'Master .NET’s built-in `IServiceCollection` container, visualize service lifetimes across HTTP requests, and spot the infamous Captive Dependency bug instantly.',
    memoryPalaceAnchor:
      'Picture the glowing purple DI Reactor Core: Singleton orbits forever, Scoped lives strictly inside one cyan HTTP Request dome, and Transient sparks fresh on every single injection.',
    simulatorCode: `builder.Services.AddSingleton<ICache, MemoryCache>();
builder.Services.AddScoped<AppDbContext>();
builder.Services.AddTransient<IEmailSender, SmtpSender>();

// BUG: Singleton capturing a Scoped service!
class ReportWorker(AppDbContext db) { } // Captive!
// FIX: Inject IServiceScopeFactory & create a scope.`,
    simulatorSteps: [
      {
        id: 'di-1',
        title: 'Singleton — One Instance for App Lifetime',
        activeLines: [1],
        narrative:
          '`AddSingleton` creates a single shared instance for the entire process. Great for stateless helpers and thread-safe caches — MUST be thread-safe!',
        memoryInspector: [
          { label: 'ICache (Singleton)', value: '1 shared instance forever', tone: 'purple' },
          { label: 'Requirement', value: 'Must be thread-safe', tone: 'amber' },
        ],
        visualCue: 'di-singleton',
      },
      {
        id: 'di-2',
        title: 'Scoped — One Instance Per HTTP Request',
        activeLines: [2],
        narrative:
          '`AddScoped` creates one `AppDbContext` per incoming HTTP request. All services within Request #1 share it; when Request #1 ends, DI calls `Dispose()` automatically!',
        memoryInspector: [
          { label: 'Request #1', value: 'DbContext #A (auto-disposed)', tone: 'cyan' },
          { label: 'Request #2', value: 'DbContext #B (isolated)', tone: 'cyan' },
        ],
        visualCue: 'di-scoped',
      },
      {
        id: 'di-3',
        title: 'Transient — Fresh Every Time',
        activeLines: [3],
        narrative:
          '`AddTransient` stamps a brand-new `SmtpSender` for every constructor that asks for it — even twice inside the same HTTP request.',
        memoryInspector: [
          { label: 'IEmailSender', value: 'New instance per injection', tone: 'amber' },
          { label: 'Best For', value: 'Lightweight stateless ops', tone: 'emerald' },
        ],
        visualCue: 'di-transient',
      },
      {
        id: 'di-4',
        title: 'RED ALERT: Captive Dependency Bug!',
        activeLines: [6, 7],
        narrative:
          'Injecting a `Scoped` `DbContext` into a `Singleton` traps it alive forever! Concurrent requests collide on one non-thread-safe `DbContext`. Fix: inject `IServiceScopeFactory` and call `CreateScope()`.',
        memoryInspector: [
          { label: 'ALARM', value: 'Singleton trapped Scoped DbContext!', tone: 'rose' },
          { label: 'Fix', value: 'Inject IServiceScopeFactory', tone: 'emerald' },
        ],
        visualCue: 'di-captive',
      },
    ],
    missions: [
      {
        id: 'di-m1',
        kind: 'predict',
        title: 'Spot the Captive Dependency',
        prompt:
          'Which service registration will cause .NET’s `ValidateScopes` check to throw an `InvalidOperationException` at startup?',
        code: `services.AddScoped<AppDbContext>();
services.AddTransient<AuditLogger>();
services.AddSingleton<MetricsStore>();`,
        options: [
          'Scoped service injecting a Singleton (`MetricsStore`)',
          'Transient service injecting a Scoped (`AppDbContext`)',
          'Singleton service (`MetricsStore`) injecting a Scoped (`AppDbContext`)',
          'Scoped service injecting a Transient (`AuditLogger`)',
        ],
        correctIndex: 2,
        explanation:
          'A longer-lived service (Singleton) must NEVER depend directly on a shorter-lived Scoped service — it holds it captive beyond its request scope!',
        xp: 140,
      },
      {
        id: 'di-m2',
        kind: 'fill-blank',
        title: 'Resolve Scoped Service Inside a BackgroundService',
        prompt:
          'A `BackgroundService` is a Singleton. Complete the safe pattern to resolve a scoped `AppDbContext` per job iteration.',
        codeTemplate: `public class CleanupWorker({{0}} scopeFactory) : BackgroundService {
  protected override async Task ExecuteAsync(CancellationToken ct) {
    using var scope = scopeFactory.{{1}}();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.PurgeExpiredAsync(ct);
  }
}`,
        blanks: [
          { answer: 'IServiceScopeFactory', hint: 'Factory interface that spawns DI scopes' },
          { answer: 'CreateScope', hint: 'Method that opens a new disposable DI scope' },
        ],
        tokenBank: [
          'IServiceScopeFactory',
          'IServiceCollection',
          'CreateScope',
          'BuildServiceProvider',
          'AppDbContext',
          'GetScope',
        ],
        explanation:
          'Injecting `IServiceScopeFactory` and calling `using var scope = scopeFactory.CreateScope()` creates a clean per-iteration scope and disposes `AppDbContext` when done.',
        xp: 150,
      },
      {
        id: 'di-m3',
        kind: 'wire-order',
        title: 'Rank Lifetimes Shortest to Longest',
        prompt: 'Order the three .NET DI lifetimes from shortest lifespan to longest lifespan.',
        items: [
          { id: 'transient', label: 'Transient', detail: 'Created every time requested' },
          { id: 'scoped', label: 'Scoped', detail: 'One per HTTP request / DI scope' },
          { id: 'singleton', label: 'Singleton', detail: 'One for the entire app process' },
        ],
        correctOrder: ['transient', 'scoped', 'singleton'],
        explanation:
          'Short-lived services may depend on longer-lived ones (Transient -> Scoped -> Singleton), never the reverse for Scoped inside Singleton!',
        xp: 120,
      },
    ],
    recallCards: [
      {
        id: 'di-r1',
        districtId: 'di-hub',
        question: 'What is a Captive Dependency in .NET DI?',
        answer:
          'When a longer-lived service (like a Singleton) injects a shorter-lived Scoped service (like `DbContext`), accidentally keeping it alive for the entire app lifetime.',
        memoryHook: 'DI Hub: A purple Singleton orb swallowing a cyan Scoped orb triggers the red containment siren.',
      },
      {
        id: 'di-r2',
        districtId: 'di-hub',
        question: 'How do you inject multiple implementations of the same interface cleanly in .NET 8+?',
        answer:
          'Use **Keyed Services** (`AddKeyedSingleton<ICache, RedisCache>("redis")` + `[FromKeyedServices("redis")]`) or inject `IEnumerable<INotifier>` to get all registrations.',
        memoryHook: 'Keyed Services tag each DI socket with a named badge so you plug into the exact one you need.',
      },
    ],
    codex: [
      {
        heading: 'DI Lifetimes & Best Practices',
        bullets: [
          '**Transient:** New instance per injection. Avoid for `IDisposable` objects created inside a root container.',
          '**Scoped:** 1 per HTTP request. Standard choice for EF Core `DbContext` and per-request context.',
          '**Singleton:** 1 per app. Must be thread-safe!',
          'Use `.NET 8+` Keyed Services (`AddKeyedScoped`) instead of awkward factory switches.',
        ],
      },
    ],
  },

  {
    id: 'design-patterns',
    order: 7,
    tier: 2,
    name: 'Design Patterns Studio',
    subtitle: 'Strategy, Decorator, Factory, Builder & Chain',
    accentColor: '#F59E0B',
    position: [-10.0, 1.6, 0.5],
    prerequisites: ['di-hub'],
    summary:
      'Learn how .NET idioms bring Gang-of-Four patterns to life — Decorator caching layers, DI-powered Strategy, Keyed Factories, Fluent Builders, Observer events, and Chain of Responsibility.',
    memoryPalaceAnchor:
      'Step inside the golden Architect Studio: translucent Decorator shells snap around a Core Service, Strategy cores hot-swap cleanly, and Chain relays pass requests down the line.',
    simulatorCode: `// Strategy + Decorator in idiomatic .NET:
interface IPricingStrategy { decimal Calc(Order o); }
sealed class VipPricing : IPricingStrategy { ... }

sealed class CachedPricing(
  IPricingStrategy inner, IMemoryCache cache) : IPricingStrategy {
  public decimal Calc(Order o) =>
    cache.GetOrCreate(o.Id, _ => inner.Calc(o));
}
// Builder: var app = WebApplication.CreateBuilder(args);`,
    simulatorSteps: [
      {
        id: 'dp-1',
        title: 'Strategy — Hot-Swappable Behavior',
        activeLines: [2, 3],
        narrative:
          'Instead of giant `if/else` or `switch` blocks for every pricing tier, **Strategy** encapsulates each algorithm behind `IPricingStrategy` so you swap or add tiers without modifying callers (Open/Closed Principle).',
        memoryInspector: [
          { label: 'Pattern', value: 'Strategy (Behavioral)', tone: 'amber' },
          { label: '.NET Idiom', value: 'Interface + Keyed DI or Func<>', tone: 'cyan' },
        ],
        visualCue: 'pattern-strategy',
      },
      {
        id: 'dp-2',
        title: 'Decorator — Snap-On Cross-Cutting Shells',
        activeLines: [5, 6, 7, 8],
        narrative:
          '**Decorator** wraps an existing `IPricingStrategy` with the *same* interface, adding caching, logging, or retries transparently without touching `VipPricing`!',
        memoryInspector: [
          { label: 'Outer Shell', value: 'CachedPricing (Decorator)', tone: 'purple' },
          { label: 'Inner Core', value: 'VipPricing (Unmodified)', tone: 'emerald' },
        ],
        visualCue: 'pattern-decorator',
      },
      {
        id: 'dp-3',
        title: 'Factory & Builder — Controlled Construction',
        activeLines: [10],
        narrative:
          '**Builder** (`WebApplication.CreateBuilder`, `StringBuilder`) assembles complex objects step-by-step; **Factory** (`IHttpClientFactory`) encapsulates pooling & instantiation logic.',
        memoryInspector: [
          { label: 'Builder', value: 'Fluent multi-step assembly', tone: 'cyan' },
          { label: 'Factory', value: 'Hides pooling / concrete type', tone: 'amber' },
        ],
        visualCue: 'pattern-factory',
      },
      {
        id: 'dp-4',
        title: 'Chain of Responsibility & Observer',
        activeLines: [5, 10],
        narrative:
          '**Chain of Responsibility** passes a request through linked handlers (literally how ASP.NET Core Middleware works!). **Observer** broadcasts events (`event`, `IObservable<T>`) to decoupled subscribers.',
        memoryInspector: [
          { label: 'Chain', value: 'Auth -> RateLimit -> Handler', tone: 'emerald' },
          { label: 'Observer', value: '1 Publisher -> N Subscribers', tone: 'purple' },
        ],
        visualCue: 'pattern-chain',
      },
    ],
    missions: [
      {
        id: 'dp-m1',
        kind: 'predict',
        title: 'Choose the Right Pattern',
        prompt:
          'You have an `IOrderRepository` talking to SQL. You want to add Redis caching and structured timing logs around it WITHOUT modifying `SqlOrderRepository` or any caller. Which pattern fits best?',
        code: `// Callers still inject IOrderRepository unchanged:
public class OrderService(IOrderRepository repo) { ... }`,
        options: [
          'Singleton Pattern',
          'Decorator Pattern (CachedOrderRepository wrapping inner IOrderRepository)',
          'Prototype Pattern',
          'Flyweight Pattern',
        ],
        correctIndex: 1,
        explanation:
          'Decorator implements the same `IOrderRepository` interface and delegates to the wrapped `inner` repository, letting you stack Caching + Logging shells cleanly!',
        xp: 140,
      },
      {
        id: 'dp-m2',
        kind: 'fill-blank',
        title: 'Implement a Caching Decorator',
        prompt: 'Complete this Decorator so it satisfies the same interface and delegates cache misses to `inner`.',
        codeTemplate: `public sealed class CachedCatalog(
  {{0}} inner, IMemoryCache cache) : ICatalog {
  public Task<Item?> GetAsync(int id) =>
    cache.GetOrCreateAsync(id, _ => {{1}}.GetAsync(id));
}`,
        blanks: [
          { answer: 'ICatalog', hint: 'Depends on the interface, not a concrete class' },
          { answer: 'inner', hint: 'Wrapped dependency invoked on cache miss' },
        ],
        tokenBank: ['ICatalog', 'SqlCatalog', 'inner', 'this', 'base', 'cache'],
        explanation:
          'By accepting `ICatalog inner` instead of a concrete class, you can stack multiple decorators (e.g., Retry -> Logging -> Caching -> SQL) in any order!',
        xp: 150,
      },
      {
        id: 'dp-m3',
        kind: 'wire-order',
        title: 'Map Real .NET APIs to Their Pattern',
        prompt:
          'Order the phases of a classic Fluent Builder -> Decorator -> Core Execution flow from startup to runtime call.',
        items: [
          { id: 'builder', label: '1. Builder: WebApplication.CreateBuilder()', detail: 'Configures services & pipeline' },
          { id: 'factory', label: '2. Factory: IHttpClientFactory.CreateClient()', detail: 'Provides pooled client instance' },
          { id: 'decorator', label: '3. Decorator: LoggingDecorator.SendAsync()', detail: 'Wraps call with timing & telemetry' },
          { id: 'strategy', label: '4. Strategy: SelectedPaymentProvider.PayAsync()', detail: 'Executes interchangeable domain algorithm' },
        ],
        correctOrder: ['builder', 'factory', 'decorator', 'strategy'],
        explanation:
          'Production .NET apps compose these seamlessly: Builder wires the host, Factory creates managed resources, Decorators layer cross-cutting concerns, and Strategies run swappable business logic.',
        xp: 140,
      },
    ],
    recallCards: [
      {
        id: 'dp-r1',
        districtId: 'design-patterns',
        question: 'How does the Decorator pattern differ from the Adapter pattern?',
        answer:
          '**Decorator** keeps the *exact same* interface while adding behavior (caching, logging). **Adapter** translates an incompatible interface into the interface your code expects.',
        memoryHook: 'Decorator snaps a glowing shell onto the same plug; Adapter is a travel plug converter.',
      },
      {
        id: 'dp-r2',
        districtId: 'design-patterns',
        question: 'Why should you register a Singleton via .NET DI (`AddSingleton`) instead of a `public static Instance` property?',
        answer:
          'Static Singletons hide dependencies, make unit testing hard (global mutable state), and bypass DI disposal/lifecycle management. DI Singletons stay mockable and cleanly disposed.',
        memoryHook: 'Let the DI Hub own the Singleton reactor instead of welding a global static wire to the floor.',
      },
      {
        id: 'dp-r3',
        districtId: 'design-patterns',
        question: 'Which Gang-of-Four design pattern powers ASP.NET Core Middleware and `DelegatingHandler`?',
        answer:
          '**Chain of Responsibility** — each handler inspects/modifies the request, optionally calls `next(ctx)` to continue the chain, or short-circuits early.',
        memoryHook: 'Golden relay gates passing the baton down the tunnel — and back out on the return trip.',
      },
    ],
    codex: [
      {
        heading: 'Idiomatic .NET Pattern Map',
        bullets: [
          '**Builder:** `WebApplicationBuilder`, `StringBuilder`, `UriBuilder`.',
          '**Factory:** `IHttpClientFactory`, `ILoggerFactory`, Keyed DI factories.',
          '**Decorator:** `BufferedStream` wrapping `FileStream`, Scrutor `Decorate<I, T>()`, caching wrappers.',
          '**Strategy:** Swappable `IComparer<T>`, `IPricingStrategy` via Keyed Services, or simple `Func<>` delegates.',
          '**Chain of Responsibility:** ASP.NET Core Middleware & `HttpClient` `DelegatingHandler`.',
          '**Caution on Repository:** Don’t blindly wrap EF Core `DbContext` in a generic `IRepository<T>` that leaks `IQueryable` or hides `Unit of Work` — `DbContext` *already is* Repository + Unit of Work!',
        ],
      },
    ],
  },
];
