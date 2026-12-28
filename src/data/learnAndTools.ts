import { DistrictId } from '../types/game';

export type ToolPowerKind =
  | 'hint-boost'
  | 'fifty-fifty'
  | 'bug-scanner'
  | 'crisis-time'
  | 'boss-shield'
  | 'combo-shield'
  | 'xp-boost';

export interface ArchitectTool {
  districtId: DistrictId;
  name: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  powerKind: ToolPowerKind;
  perkTitle: string;
  perkDescription: string;
  color: string;
}

export interface LessonCard {
  heading: string;
  body: string;
  code?: string;
  takeaway: string;
}

export interface DistrictLesson {
  districtId: DistrictId;
  estimatedMinutes: number;
  introHook: string;
  cards: [LessonCard, LessonCard, LessonCard];
  forgeCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  tool: ArchitectTool;
}

export const DISTRICT_LESSONS: Record<DistrictId, DistrictLesson> = {
  'type-foundry': {
    districtId: 'type-foundry',
    estimatedMinutes: 2,
    introHook:
      'Every variable in C# lives either directly on the ultra-fast Stack or on the Managed Heap behind a pointer. Mastering this single rule prevents 80% of subtle C# state bugs.',
    cards: [
      {
        heading: '1. Value Types (Stack) vs. Reference Types (Heap)',
        body: 'Think of a `struct` (like `int`, `DateTime`, `Point`) as handing someone a **photocopy** of a document — edits to their copy never change yours. A `class` hands them a **shared Google Doc link** — editing it changes the same object on the Heap for everyone!',
        code: `struct Point { public int X; }  // Value type -> Stack copy
class User { public string Name = ""; } // Reference -> Heap link`,
        takeaway: 'Structs copy values independently; classes share references to one Heap object.',
      },
      {
        heading: '2. Hidden Cost: Boxing & Nullable Safety',
        body: 'Assigning a value type (`int`) into `object` wraps it in a Heap box (**boxing**) — costing RAM and Garbage Collector work. Meanwhile, `string?` marks variables that can legally be `null` so the compiler catches `NullReferenceException` before runtime.',
        code: `int n = 42;
object boxed = n; // Heap allocation! Avoid in hot loops.
string? nickname = null; // Compiler enforces null check`,
        takeaway: 'Avoid boxing value types to `object`; turn on `<Nullable>enable</Nullable>` for compile-time null safety.',
      },
      {
        heading: '3. Modern C# Records & `with` Cloning',
        body: 'Need reference-type convenience *without* accidental shared-state mutation? Declare a `record`! Two records with the same data compare equal (`==`), and `with { ... }` produces a clean modified copy.',
        code: `record Order(int Id, decimal Total);
var updated = original with { Total = 99m };`,
        takeaway: 'Use `record` for DTOs and immutable domain values; use `readonly record struct` for tiny values <= 16 bytes.',
      },
    ],
    forgeCheck: {
      question: 'Why does assigning `int count = 5; object o = count;` allocate memory on the Managed Heap?',
      options: [
        'Because all integers live on the Heap in .NET',
        'Because converting a value type (`int`) to `object` boxes it inside a Heap wrapper',
        'Because `object` automatically clones the entire Call Stack',
      ],
      correctIndex: 1,
      explanation: 'Correct! Boxing wraps a Stack value type inside a Heap object — you forged the Stack Caliper!',
    },
    tool: {
      districtId: 'type-foundry',
      name: 'Stack Caliper',
      rarity: 'Common',
      powerKind: 'hint-boost',
      perkTitle: 'Precision Hint Lens',
      perkDescription: 'Unlocks an instant guided memory/logic hint inside Missions (free, no XP penalty).',
      color: '#22D3EE',
    },
  },

  'oop-citadel': {
    districtId: 'oop-citadel',
    estimatedMinutes: 2,
    introHook:
      'Clean .NET systems depend on contracts (`interface`), not concrete classes — and modern C# adds `sealed` speed boosts and expressive pattern matching.',
    cards: [
      {
        heading: '1. Interfaces & Polymorphic Dispatch',
        body: 'An `interface` is a plug socket: your checkout code talks to `IPaymentGateway`, letting you swap Stripe, PayPal, or a Fake test gateway without changing one line of business logic.',
        code: `interface INotifier { void Send(string msg); }
sealed class EmailNotifier : INotifier { ... }`,
        takeaway: 'Program to interfaces for decoupled, testable .NET services.',
      },
      {
        heading: '2. `virtual` / `override` vs. The `new` Trap',
        body: 'In C#, methods are non-virtual by default. Base methods must be `virtual` or `abstract` for subclasses to `override` them. Using `new` merely *hides* the method — calling through a base reference still runs the old base version!',
        code: `class Animal { public virtual string Speak() => "..."; }
class Dog : Animal { public override string Speak() => "Woof"; }`,
        takeaway: 'Always use `override` (never `new`) for true runtime polymorphism.',
      },
      {
        heading: '3. `sealed` Performance & Switch Expressions',
        body: 'Marking concrete classes `sealed` lets the .NET JIT **devirtualize and inline** calls! And C# `switch` expressions match both types and properties cleanly with `_` as the default discard.',
        code: `decimal Fee(Order o) => o switch {
  { IsVip: true, Total: > 100m } => 0m,
  _ => 9.99m
};`,
        takeaway: 'Seal leaf classes by default and embrace pattern matching over nested `if`/`as` casts.',
      },
    ],
    forgeCheck: {
      question: 'Why do senior .NET teams mark concrete leaf classes `sealed`?',
      options: [
        'It makes the class immutable automatically',
        'It prevents fragile inheritance AND lets the JIT devirtualize and inline method calls',
        'It converts the class into a struct',
      ],
      correctIndex: 1,
      explanation: 'Spot on! Sealing unlocks JIT devirtualization — you forged the Vtable Prism!',
    },
    tool: {
      districtId: 'oop-citadel',
      name: 'Vtable Prism',
      rarity: 'Rare',
      powerKind: 'fifty-fifty',
      perkTitle: '50/50 Choice Eliminator',
      perkDescription: 'Eliminates 1 wrong option in Predict Missions and 3-Shield Boss Gates!',
      color: '#8B5CF6',
    },
  },

  'generics-arena': {
    districtId: 'generics-arena',
    estimatedMinutes: 2,
    introHook:
      'Generics let you write one reusable algorithm that stays 100% type-safe and zero-boxing, while choosing the right collection separates 1ms APIs from 10-second timeouts.',
    cards: [
      {
        heading: '1. Reified .NET Generics (`<T>`) & Constraints',
        body: 'Unlike languages that erase generic types at runtime, the .NET CLR keeps `<T>` alive and JIT-compiles dedicated native code for value types (`List<int>` stores raw ints with zero boxing). Add `where T : ...` to constrain capabilities.',
        code: `T Create<T>() where T : new() => new T();`,
        takeaway: '.NET generics give full compile-time type safety AND zero-boxing runtime speed.',
      },
      {
        heading: '2. Delegates (`Func` / `Action`) & Variance (`out` / `in`)',
        body: '`Action<T>` returns void; `Func<T, TResult>` returns `TResult`. Remember variance: `out` produces values (`IEnumerable<Dog>` works as `IEnumerable<Animal>`); `in` consumes values (`Action<Animal>` works as `Action<Dog>`).',
        code: `Func<int, bool> isEven = n => n % 2 == 0;
Action<string>? onLog = msg => Console.WriteLine(msg);`,
        takeaway: '`out` = Producer (Covariant); `in` = Consumer (Contravariant).',
      },
      {
        heading: '3. Big-O Collections: `List<T>` vs. `Dictionary` / `HashSet`',
        body: '`List<T>.Contains()` scans item-by-item in **O(N)**. `Dictionary<K,V>` and `HashSet<T>` jump straight to a hash bucket in **O(1)**! Always use `TryGetValue` to avoid double-hashing, and keep keys immutable.',
        code: `if (cache.TryGetValue(key, out var item)) return item; // 1 probe!`,
        takeaway: 'Use `HashSet`/`Dictionary` + `TryGetValue` for fast lookups; never mutate a key after insertion.',
      },
    ],
    forgeCheck: {
      question: 'Which lookup is faster and cleaner on a `Dictionary<string, int>`?',
      options: [
        '`if (dict.ContainsKey(k)) return dict[k];`',
        '`dict.TryGetValue(k, out var val)` (single O(1) hash probe)',
        '`dict.FirstOrDefault(x => x.Key == k)`',
      ],
      correctIndex: 1,
      explanation: 'Nice! `TryGetValue` hashes once instead of twice — you forged the Hash Compass!',
    },
    tool: {
      districtId: 'generics-arena',
      name: 'Hash Compass',
      rarity: 'Common',
      powerKind: 'hint-boost',
      perkTitle: 'Big-O Complexity Guide',
      perkDescription: 'Reveals guided complexity and data-structure nudges inside Missions.',
      color: '#6366F1',
    },
  },

  'linq-factory': {
    districtId: 'linq-factory',
    estimatedMinutes: 2,
    introHook:
      'LINQ is one of C#’s biggest superpowers — once you visualize its lazy "pull conveyor belt", deferred execution and `IQueryable` SQL translation click forever.',
    cards: [
      {
        heading: '1. Deferred Execution (Nothing Runs Yet!)',
        body: 'Calling `.Where(...)` or `.Select(...)` does **not** loop immediately. It builds a lightweight query blueprint that only streams items one-by-one when a terminal operator (`ToList`, `foreach`, `Count`, `Any`) pulls!',
        code: `var q = orders.Where(o => o.Total > 100); // 0 loops so far!
var top3 = q.Take(3).ToList(); // Pulls only until 3 match!`,
        takeaway: 'Filter (`Where`) early, cap (`Take`), and materialize once (`ToList`) at the end.',
      },
      {
        heading: '2. Avoid Double Enumeration & `.Count() > 0`',
        body: 'Iterating a deferred `IEnumerable<T>` twice (e.g., `.Any()` then `foreach`) runs the entire underlying query twice! Also prefer `.Any()` over `.Count() > 0` because `.Any()` stops on the very first element.',
        code: `var list = FetchOrders().ToList(); // Materialize ONCE!
if (list.Count > 0) foreach (var o in list) Process(o);`,
        takeaway: 'Materialize expensive iterables once before multiple passes; prefer `.Any()` over `.Count() > 0`.',
      },
      {
        heading: '3. `IEnumerable<T>` vs. `IQueryable<T>`',
        body: '`IEnumerable<T>` filters **in C# RAM** using compiled delegates (`Func<>`). `IQueryable<T>` captures an **Expression Tree** so EF Core translates your C# `.Where()` straight into SQL `WHERE` on the database server!',
        code: `// Good: SQL runs WHERE IsActive = 1
await db.Users.Where(u => u.IsActive).ToListAsync();`,
        takeaway: 'Keep `.Where()` BEFORE `.ToListAsync()` on EF Core queries so SQL filters the rows.',
      },
    ],
    forgeCheck: {
      question: 'When does `var evens = nums.Where(n => n % 2 == 0);` actually inspect elements?',
      options: [
        'Immediately on that exact line',
        'Only later when enumerated by `foreach`, `.ToList()`, `.Any()`, or `.Count()`',
        'On a separate background thread automatically',
      ],
      correctIndex: 1,
      explanation: 'Exactly! Deferred execution waits for a terminal consumer — you forged the Deferred Lens!',
    },
    tool: {
      districtId: 'linq-factory',
      name: 'Deferred Lens',
      rarity: 'Common',
      powerKind: 'hint-boost',
      perkTitle: 'Pipeline Order Hint',
      perkDescription: 'Provides step-by-step streaming/order hints during Wire-Order & LINQ missions.',
      color: '#10B981',
    },
  },

  'async-harbor': {
    districtId: 'async-harbor',
    estimatedMinutes: 2,
    introHook:
      'The #1 myth about `async`/`await` is that it creates new threads. In reality, it **frees** existing ThreadPool threads during I/O waits so one server can handle 10,000+ users!',
    cards: [
      {
        heading: '1. "There Is No Thread" During Async I/O',
        body: 'When your code hits `await http.GetAsync(...)`, the C# compiler’s state machine pauses the method and **returns the ThreadPool thread** to serve other HTTP requests while the OS network card waits.',
        code: `// Thread is FREED while database/HTTP responds!
var user = await api.GetUserAsync(ct);`,
        takeaway: 'Async I/O is about scalability (non-blocking threads), not spawning extra CPU threads.',
      },
      {
        heading: '2. Concurrent I/O with `Task.WhenAll`',
        body: 'Awaiting two independent calls one after another adds their latencies (`200ms + 300ms = 500ms`). Starting both tasks first and awaiting `Task.WhenAll(t1, t2)` runs them concurrently (`max = 300ms`)!',
        code: `var t1 = GetUserAsync(ct);
var t2 = GetOrdersAsync(ct);
await Task.WhenAll(t1, t2);`,
        takeaway: 'Start independent async I/O tasks first, then `await Task.WhenAll(...)`.',
      },
      {
        heading: '3. Never `.Result`, Never `async void`, Always `CancellationToken`',
        body: 'Calling `.Result` or `.Wait()` blocks threads (ThreadPool starvation & deadlocks). `async void` crashes the entire process if it throws. Always return `Task` and forward `CancellationToken ct`.',
        code: `public async Task SyncAsync(CancellationToken ct) {
  await _db.SaveChangesAsync(ct);
}`,
        takeaway: 'Async all the way down: `await` + `Task` + `CancellationToken`.',
      },
    ],
    forgeCheck: {
      question: 'Why is calling `task.Result` inside an ASP.NET Core endpoint dangerous under heavy traffic?',
      options: [
        'It deletes the result after reading it once',
        'It blocks a ThreadPool worker thread doing nothing while I/O waits, causing ThreadPool starvation',
        'It makes the method run twice',
      ],
      correctIndex: 1,
      explanation: 'Nailed it! Async all the way keeps threads free — you forged the Await Anchor (+10s in Crisis Mode)!',
    },
    tool: {
      districtId: 'async-harbor',
      name: 'Await Anchor',
      rarity: 'Epic',
      powerKind: 'crisis-time',
      perkTitle: '+10s Crisis Mode Time',
      perkDescription: 'Starts every Crisis Defense shift with 70 seconds instead of 60 seconds!',
      color: '#38BDF8',
    },
  },

  'di-hub': {
    districtId: 'di-hub',
    estimatedMinutes: 2,
    introHook:
      'Dependency Injection is built right into .NET. Understanding the 3 lifetimes (`Transient`, `Scoped`, `Singleton`) prevents one of the nastiest production bugs: Captive Dependencies.',
    cards: [
      {
        heading: '1. The 3 Lifetimes Compared',
        body: '**Transient:** brand-new instance every time injected. **Scoped:** one shared instance per HTTP request (perfect for EF Core `DbContext`), auto-disposed when the request ends. **Singleton:** one shared instance for the entire app (must be thread-safe!).',
        code: `services.AddSingleton<ICache, MemoryCache>();
services.AddScoped<AppDbContext>();
services.AddTransient<IEmailSender, SmtpSender>();`,
        takeaway: 'Lifespan order: Transient (shortest) → Scoped (per request) → Singleton (app lifetime).',
      },
      {
        heading: '2. The Captive Dependency Bug',
        body: 'Never inject a shorter-lived **Scoped** service (`AppDbContext`) directly into a **Singleton** (`BackgroundService` or `MemoryCache`)! The Singleton holds it hostage forever across concurrent requests.',
        code: `// SAFE inside a Singleton / BackgroundService:
using var scope = _scopeFactory.CreateScope();
var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();`,
        takeaway: 'In Singletons, inject `IServiceScopeFactory` and call `CreateScope()` per unit of work.',
      },
      {
        heading: '3. Modern .NET 8+ Keyed Services',
        body: 'Need two implementations of `ICache` (e.g., Redis and Memory)? Register them with named keys using `AddKeyedSingleton` and resolve cleanly with `[FromKeyedServices("redis")]`.',
        code: `builder.Services.AddKeyedSingleton<ICache, RedisCache>("redis");`,
        takeaway: 'Use Keyed Services instead of hand-rolled switch-statement factories.',
      },
    ],
    forgeCheck: {
      question: 'How should a `Singleton` `BackgroundService` safely use a `Scoped` `AppDbContext`?',
      options: [
        'Inject `AppDbContext` directly in the constructor',
        'Inject `IServiceScopeFactory` and open a `using var scope = CreateScope()` per job',
        'Change `AppDbContext` to `static`',
      ],
      correctIndex: 1,
      explanation: 'Spot on! Creating a scope per job prevents captive dependencies — you forged the Scope Scanner!',
    },
    tool: {
      districtId: 'di-hub',
      name: 'Scope Scanner',
      rarity: 'Rare',
      powerKind: 'hint-boost',
      perkTitle: 'Lifetime & Captive Detector',
      perkDescription: 'Highlights service lifetime traps and DI hints during Missions.',
      color: '#A855F7',
    },
  },

  'design-patterns': {
    districtId: 'design-patterns',
    estimatedMinutes: 2,
    introHook:
      'Design Patterns aren’t dusty UML diagrams — ASP.NET Core and .NET libraries use Builder, Factory, Strategy, Decorator, and Chain of Responsibility everywhere!',
    cards: [
      {
        heading: '1. Strategy & Decorator (Composition Over Inheritance)',
        body: '**Strategy** swaps algorithms behind one interface (`IPricingStrategy`). **Decorator** wraps an interface with *the exact same interface* to snap on caching, logging, or retries without modifying the inner class!',
        code: `sealed class CachedRepo(IRepo inner, IMemoryCache cache) : IRepo {
  public Task<Item?> Get(int id) => cache.GetOrCreateAsync(id, _ => inner.Get(id));
}`,
        takeaway: 'Decorator = same interface + added cross-cutting layer; Adapter = converts incompatible interfaces.',
      },
      {
        heading: '2. Builder & Factory in Real .NET',
        body: '**Builder** (`WebApplication.CreateBuilder`, `StringBuilder`) assembles complex objects step-by-step. **Factory** (`IHttpClientFactory`, `ILoggerFactory`) hides pooling, lifetimes, and concrete instantiation.',
        code: `var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();`,
        takeaway: 'Prefer DI-managed Singletons (`AddSingleton`) over `public static Instance` globals.',
      },
      {
        heading: '3. Chain of Responsibility & Observer',
        body: '**Chain of Responsibility** links handlers that each process and pass `next(ctx)` along — literally how ASP.NET Middleware works! **Observer** decouples publishers from subscribers via C# `event` or `IObservable<T>`.',
        code: `// Each middleware wraps the next handler in the chain:
app.Use(async (ctx, next) => { await next(ctx); });`,
        takeaway: 'Recognizing these 6 patterns lets you read any enterprise .NET codebase instantly.',
      },
    ],
    forgeCheck: {
      question: 'You want to add Redis caching and timing logs around `IOrderRepository` without modifying `SqlOrderRepository`. Which pattern fits best?',
      options: [
        'Decorator Pattern (wrapping inner `IOrderRepository`)',
        'Public static Singleton property',
        'Deep 4-level class inheritance',
      ],
      correctIndex: 0,
      explanation: 'Brilliant! Decorator snaps caching & logging cleanly around the interface — you forged the Decorator Cloak (Boss Shield)!',
    },
    tool: {
      districtId: 'design-patterns',
      name: 'Decorator Cloak',
      rarity: 'Epic',
      powerKind: 'boss-shield',
      perkTitle: 'Boss Strike Absorption',
      perkDescription: 'Absorbs 1 deflected strike per 3-Shield Tier Boss Gate and reveals a tactical clue!',
      color: '#F59E0B',
    },
  },

  'clr-gc-island': {
    districtId: 'clr-gc-island',
    estimatedMinutes: 2,
    introHook:
      'Knowing how .NET’s Generational Garbage Collector thinks lets you diagnose latency spikes, LOH fragmentation, and handle leaks like a principal engineer.',
    cards: [
      {
        heading: '1. Generational GC (Gen 0 → Gen 1 → Gen 2)',
        body: 'Most objects die young (e.g., per HTTP request). New small objects land in **Gen 0** via a fast pointer bump and sweep in sub-milliseconds. Survivors promote to **Gen 1**, and long-lived survivors reach **Gen 2** (expensive full GC!).',
        code: `var temp = new byte[1024]; // Gen 0 -> dies fast & cheap!`,
        takeaway: 'Short-lived objects in Gen 0 are cheap; full Gen 2 collections cause noticeable pauses.',
      },
      {
        heading: '2. The 85 KB Large Object Heap (LOH) Rule',
        body: 'Any object **>= 85,000 bytes** skips Gen 0 and goes straight to the **LOH**, which is only collected during expensive Gen 2 sweeps! Always pool big buffers with `ArrayPool<byte>.Shared`.',
        code: `var big = new byte[100_000]; // >= 85 KB -> Straight to LOH!`,
        takeaway: 'Never allocate >= 85 KB arrays per request — rent and return via `ArrayPool<T>.Shared`.',
      },
      {
        heading: '3. `IDisposable` + `using` & Managed Memory Leaks',
        body: 'The GC cleans managed RAM, **not** OS file handles or DB sockets. Always wrap `IDisposable` resources in `using var` (compiles to `try/finally Dispose()`). Remember: static caches & unsubscribed events still leak managed RAM!',
        code: `using var reader = new StreamReader(path); // Guaranteed Dispose()!`,
        takeaway: 'Always `using` disposables, never call `GC.Collect()` in prod, and bound static caches.',
      },
    ],
    forgeCheck: {
      question: 'At what threshold does a .NET object bypass Gen 0 and land directly on the Large Object Heap (LOH)?',
      options: ['1,024 bytes (1 KB)', '85,000 bytes (~85 KB)', '10,000,000 bytes (10 MB)'],
      correctIndex: 1,
      explanation: 'Correct! >= 85,000 bytes hits the LOH — you forged the GC Sweeper Beam (Bug-Fix Auto-Scanner)!',
    },
    tool: {
      districtId: 'clr-gc-island',
      name: 'GC Sweeper Beam',
      rarity: 'Epic',
      powerKind: 'bug-scanner',
      perkTitle: 'Bug-Line Auto-Scanner',
      perkDescription: 'Instantly scans and highlights the exact buggy line in Bug-Fix Missions!',
      color: '#F43F5E',
    },
  },

  'concurrency-foundry': {
    districtId: 'concurrency-foundry',
    estimatedMinutes: 2,
    introHook:
      'Multi-threaded bugs are the hardest bugs in software. .NET gives you 4 precision tools — pick the right one for counters, sync sections, async gates, and producer/consumer queues.',
    cards: [
      {
        heading: '1. Atomic Counters: `Interlocked`',
        body: 'Even `count++` is NOT thread-safe (it’s 3 CPU steps: read, add, write). For simple counters or flags shared across threads, use lock-free `Interlocked.Increment(ref count)`.',
        code: `Interlocked.Increment(ref _requestCount); // 100% atomic!`,
        takeaway: 'Reach for `Interlocked` first for simple shared numbers.',
      },
      {
        heading: '2. Sync `Lock` (.NET 9+) vs. Async `SemaphoreSlim`',
        body: 'You **cannot `await` inside `lock`** because locks belong to one OS thread while `await` can resume on another! Use `.NET 9 System.Threading.Lock` for tiny sync blocks, and `await _sem.WaitAsync(ct)` + `finally Release()` for async.',
        code: `await _sem.WaitAsync(ct);
try { await WriteFileAsync(ct); } finally { _sem.Release(); }`,
        takeaway: 'Sync = `Lock`; Async = `SemaphoreSlim(1, 1)` with `try/finally Release()`.',
      },
      {
        heading: '3. Bounded `System.Threading.Channels<T>`',
        body: 'Building a background worker queue? Prefer `Channel.CreateBounded<Job>(1000)` over unbounded queues or `BlockingCollection`. When full, bounded channels apply **async backpressure** so traffic spikes never cause OOM crashes!',
        code: `var ch = Channel.CreateBounded<Job>(new BoundedChannelOptions(1000));
await foreach (var job in ch.Reader.ReadAllAsync(ct)) ...`,
        takeaway: 'Bounded `Channel<T>` gives blazing-fast async producer-consumer pipelines with safe RAM bounds.',
      },
    ],
    forgeCheck: {
      question: 'Which primitive should you use when you must guard an `await SaveAsync()` call so only one async operation enters at a time?',
      options: [
        '`lock (_syncObj) { await SaveAsync(); }`',
        '`SemaphoreSlim(1, 1)` with `await WaitAsync()` and `finally Release()`',
        '`List<Task>`',
      ],
      correctIndex: 1,
      explanation: 'Exactly! `SemaphoreSlim` supports async waiting — you forged the Semaphore Key!',
    },
    tool: {
      districtId: 'concurrency-foundry',
      name: 'Semaphore Key',
      rarity: 'Rare',
      powerKind: 'hint-boost',
      perkTitle: 'Concurrency Safeguard Hint',
      perkDescription: 'Reveals thread-safety and locking guidance during tricky concurrency missions.',
      color: '#FB923C',
    },
  },

  'aspnet-gateway': {
    districtId: 'aspnet-gateway',
    estimatedMinutes: 2,
    introHook:
      'Every HTTP request in ASP.NET Core travels through a nested Russian-doll middleware pipeline. Ordering it right — and pooling outbound `HttpClient`s — keeps production rock-solid.',
    cards: [
      {
        heading: '1. Middleware Order Matters!',
        body: 'Middleware runs in registration order going IN and reverse order going OUT. Put `UseExceptionHandler` outermost, then `UseAuthentication` (WHO are you?) strictly **before** `UseAuthorization` (ALLOWED?), then endpoints innermost.',
        code: `app.UseExceptionHandler("/error");
app.UseAuthentication(); // Populates HttpContext.User
app.UseAuthorization();  // Checks [Authorize] policies`,
        takeaway: 'Exception → Authentication → Authorization → Endpoints. Auth can short-circuit 401 early!',
      },
      {
        heading: '2. Stop Socket Exhaustion with `IHttpClientFactory`',
        body: 'Calling `using var c = new HttpClient()` per request closes TCP sockets into OS `TIME_WAIT` for ~240s, eventually crashing with `SocketException`! `IHttpClientFactory` pools handlers and refreshes DNS automatically.',
        code: `var client = _httpClientFactory.CreateClient("payments");`,
        takeaway: 'Never `using new HttpClient()` per request — always inject `IHttpClientFactory` or Typed Clients.',
      },
      {
        heading: '3. The 3 Options Interfaces',
        body: '`IOptions<T>` (Singleton, reads once at startup), `IOptionsSnapshot<T>` (Scoped, reloads per request), and `IOptionsMonitor<T>` (Singleton, live `.CurrentValue` reload when config changes!).',
        code: `// Live config reload inside a Singleton worker:
var flags = _optionsMonitor.CurrentValue;`,
        takeaway: 'Need live reload inside a Singleton? Always use `IOptionsMonitor<T>`!',
      },
    ],
    forgeCheck: {
      question: 'What happens if `app.UseAuthorization()` is registered BEFORE `app.UseAuthentication()`?',
      options: [
        'Endpoints run 2x faster',
        'Protected endpoints fail with 401 because `HttpContext.User` has not been authenticated yet',
        'ASP.NET Core silently reorders them for you',
      ],
      correctIndex: 1,
      explanation: 'Right! Check identity (`Authentication`) before permissions (`Authorization`) — you forged the Middleware Shield!',
    },
    tool: {
      districtId: 'aspnet-gateway',
      name: 'Middleware Shield',
      rarity: 'Epic',
      powerKind: 'combo-shield',
      perkTitle: 'Crisis Combo Protector',
      perkDescription: 'Protects your Combo Multiplier once per Crisis Mode shift if you pick a wrong patch!',
      color: '#14B8A6',
    },
  },

  'efcore-vault': {
    districtId: 'efcore-vault',
    estimatedMinutes: 2,
    introHook:
      'Entity Framework Core can be blazing fast — as long as you avoid the 3 classic ORM traps: N+1 queries, unnecessary Change Tracking on reads, and filtering in RAM instead of SQL.',
    cards: [
      {
        heading: '1. Skip the Change Tracker on Reads (`AsNoTracking`)',
        body: 'By default EF Core snapshots every loaded entity in RAM so `SaveChangesAsync()` knows what changed. On read-only GET APIs, `.AsNoTracking()` skips all snapshots — cutting RAM, GC, and CPU sharply!',
        code: `var items = await db.Orders.AsNoTracking().ToListAsync(ct);`,
        takeaway: 'Always add `.AsNoTracking()` (or DTO `.Select(...)`) on read-only queries.',
      },
      {
        heading: '2. Banish the N+1 Query Storm & Full-Table Scans',
        body: 'Accessing lazy-loaded `o.Customer` inside a 50-row loop fires **51 SQL queries**! Project exact columns with `.Select(o => new Dto(...))` or eager-load with `.Include()`. And always put `.Where()` BEFORE `.ToListAsync()`!',
        code: `var dtos = await db.Orders.AsNoTracking()
  .Where(o => o.IsOpen)
  .Select(o => new OrderDto(o.Id, o.Customer.Name))
  .ToListAsync(ct); // 1 crisp SQL query!`,
        takeaway: 'Filter on `IQueryable` first, project only needed columns, and avoid lazy-loading loops.',
      },
      {
        heading: '3. Bulk SQL Updates Without Loading Entities',
        body: 'In EF Core 7+, `ExecuteUpdateAsync` and `ExecuteDeleteAsync` execute a single direct SQL `UPDATE`/`DELETE` statement without pulling a single entity into memory!',
        code: `await db.Users.Where(u => !u.IsActive)
  .ExecuteDeleteAsync(ct); // 0 entities loaded into RAM!`,
        takeaway: 'Use `ExecuteUpdateAsync`/`ExecuteDeleteAsync` for set-based bulk mutations.',
      },
    ],
    forgeCheck: {
      question: 'Why does `.Select(o => new OrderDto(o.Id, o.Customer.Name))` beat fetching full entities with `.Include()` on read APIs?',
      options: [
        'It only fetches the exact columns needed in 1 SQL query AND automatically skips Change Tracker overhead',
        'It disables SQL indexes',
        'It caches rows permanently in browser localStorage',
      ],
      correctIndex: 0,
      explanation: 'Spot on! Lean projections keep SQL and GC minimal — you forged the SQL X-Ray!',
    },
    tool: {
      districtId: 'efcore-vault',
      name: 'SQL X-Ray',
      rarity: 'Rare',
      powerKind: 'hint-boost',
      perkTitle: 'Query Plan & Tracking Lens',
      perkDescription: 'Reveals SQL translation and Change-Tracker clues inside Missions.',
      color: '#3B82F6',
    },
  },

  'zero-alloc-express': {
    districtId: 'zero-alloc-express',
    estimatedMinutes: 2,
    introHook:
      'Welcome to top-1% .NET performance: slicing strings & byte arrays with **0 bytes allocated**, crossing `await` with `Memory<T>`, and shipping instant-start Native AOT binaries.',
    cards: [
      {
        heading: '1. Zero-Allocation Slicing with `Span<T>`',
        body: '`string.Split()` allocates new strings + arrays on the Heap every call. `ReadOnlySpan<char>` is a Stack-only `ref struct` holding `(pointer, length)` — `.Slice(4, 4)` views existing memory with **0 bytes allocated**!',
        code: `ReadOnlySpan<char> span = "ORD-2026-99".AsSpan();
int year = int.Parse(span.Slice(4, 4)); // 0 B allocated!`,
        takeaway: '`Span<T>` gives C++-level zero-alloc slicing with 100% .NET memory safety.',
      },
      {
        heading: '2. `Span<T>` vs. `Memory<T>` & `ValueTask<T>`',
        body: 'Because `Span<T>` is a Stack-only `ref struct`, it cannot cross an `await` boundary (async state machines live on the Heap). Pass `Memory<T>` across `await`, then call `.Span` inside sync helpers! Use `ValueTask<T>` for hot sync-completion paths — and **never await it twice**.',
        code: `async Task SendAsync(ReadOnlyMemory<byte> buf) {
  await socket.SendAsync(buf); // Memory<T> is async-safe!
}`,
        takeaway: '`Span<T>` = sync/Stack; `Memory<T>` = async/fields; `ValueTask<T>` = await strictly once.',
      },
      {
        heading: '3. Native AOT + Roslyn Source Generators',
        body: '`<PublishAot>true</PublishAot>` compiles C# ahead-of-time to native machine code for sub-20ms cold starts. Pair it with compile-time Source Generators (`[JsonSerializable]`, `[GeneratedRegex]`, `[LoggerMessage]`) to eliminate runtime reflection!',
        code: `[JsonSerializable(typeof(OrderDto))]
partial class AppJsonContext : JsonSerializerContext { }`,
        takeaway: 'Source Generators replace slow runtime reflection with compile-time C# — unlocking Native AOT.',
      },
    ],
    forgeCheck: {
      question: 'Why does the compiler forbid holding a `Span<byte>` variable across an `await`?',
      options: [
        '`Span<T>` is a Stack-only `ref struct` and cannot be hoisted onto the Heap inside an async state machine',
        '`Span<T>` only supports UTF-16 strings',
        'Async methods cannot read byte arrays',
      ],
      correctIndex: 0,
      explanation: 'Legendary mastery! Use `Memory<byte>` across `await` — you forged the Legendary Span Blade (+25% XP & Score everywhere)!',
    },
    tool: {
      districtId: 'zero-alloc-express',
      name: 'Span Blade',
      rarity: 'Legendary',
      powerKind: 'xp-boost',
      perkTitle: '+25% Global XP & Crisis Score',
      perkDescription: 'Permanently boosts XP from Lessons & Missions and Score in Crisis Defense by +25%!',
      color: '#84CC16',
    },
  },

  'resilience-bastion': {
    districtId: 'resilience-bastion',
    estimatedMinutes: 2,
    introHook:
      'In distributed microservices, networks *will* glitch and downstream APIs *will* slow down. Modern `.NET` resilience pipelines (Polly v8) keep a 2-second hiccup from snowballing into a full site outage.',
    cards: [
      {
        heading: '1. `AddStandardResilienceHandler()` & Jitter',
        body: 'In .NET 8/9, one line wires Total Timeout → Retry → Circuit Breaker → Attempt Timeout. Always keep **Jitter** (`UseJitter = true`) enabled so thousands of retrying clients don’t slam a recovering server in synchronized thundering-herd waves!',
        code: `builder.Services.AddHttpClient("pay")
  .AddStandardResilienceHandler(); // Includes Jitter + Breaker!`,
        takeaway: 'Exponential backoff + randomized Jitter defeats synchronized retry storms.',
      },
      {
        heading: '2. Circuit Breakers (`Closed → Open → Half-Open`)',
        body: 'If a downstream service fails >50% of calls, retrying only makes it worse! A **Circuit Breaker** trips **OPEN**, failing fast locally until a break timer expires, then lets 1 **Half-Open** probe test recovery.',
        code: `opt.CircuitBreaker.FailureRatio = 0.5;
opt.CircuitBreaker.BreakDuration = TimeSpan.FromSeconds(15);`,
        takeaway: 'Circuit Breakers stop your service from DDoSing an already-struggling dependency.',
      },
      {
        heading: '3. Idempotency Keys & Rate Limiting',
        body: 'Never retry a `POST /charges` payment blindly — attach a stable, order-scoped `Idempotency-Key` header so retries never double-charge! On your inbound edge, use ASP.NET Core `AddRateLimiter` (Token Bucket) to return `429` under abuse.',
        code: `req.Headers.Add("Idempotency-Key", order.Id.ToString());`,
        takeaway: 'Only retry idempotent ops (or stamp an Idempotency Key); guard inbound APIs with Rate Limiting.',
      },
    ],
    forgeCheck: {
      question: 'Why must you enable randomized Jitter (`UseJitter = true`) on exponential retries in microservices?',
      options: [
        'It makes HTTP/1.1 upgrade to HTTP/3',
        'It spreads retry attempts randomly so thousands of pods don’t slam a recovering server at the exact same second (thundering herd)',
        'It skips timeouts completely',
      ],
      correctIndex: 1,
      explanation: 'Spot on! Jitter breaks up thundering herds — you forged the Circuit Shield!',
    },
    tool: {
      districtId: 'resilience-bastion',
      name: 'Circuit Shield',
      rarity: 'Epic',
      powerKind: 'boss-shield',
      perkTitle: 'Cascade Surge Absorber',
      perkDescription: 'Reinforces Boss Gate defense and reveals distributed fault-tolerance clues!',
      color: '#EC4899',
    },
  },

  'grpc-streaming-hub': {
    districtId: 'grpc-streaming-hub',
    estimatedMinutes: 2,
    introHook:
      'REST/JSON is great for public browsers, but internal .NET microservices crave speed and strict contracts. Enter **gRPC** (HTTP/2 + binary Protobuf) paired with **SignalR** for live browser push.',
    cards: [
      {
        heading: '1. Binary Protobuf & Build-Time C# Contracts',
        body: 'Write one `.proto` contract and .NET generates fast strongly-typed C# clients and servers at compile time. Protobuf encodes field numbers in compact binary (3x–7x smaller than JSON) — never reuse a retired field number!',
        code: `message StockTick { string sku = 1; int32 qty = 2; } // Never renumber 1 or 2!`,
        takeaway: 'gRPC delivers strict cross-language contracts and tiny binary payloads over multiplexed HTTP/2.',
      },
      {
        heading: '2. 4 Streaming Modes & Wire-Propagated Deadlines',
        body: 'gRPC supports Unary, Server Streaming, Client Streaming, and Bi-Directional Streaming (`await foreach` via `ReadAllAsync(ct)`). Always pass a `deadline` — gRPC propagates the remaining time budget across every downstream service!',
        code: `using var call = _client.StreamStock(req, deadline: DateTime.UtcNow.AddSeconds(2));`,
        takeaway: 'Pool channels via `AddGrpcClient<T>()` and always propagate gRPC `deadline`s.',
      },
      {
        heading: '3. SignalR for Real-Time Browser Push',
        body: 'Browsers love **ASP.NET Core SignalR** (WebSockets + automatic fallback + Groups). When scaling past 1 Kubernetes pod, always attach a **Redis Backplane** or Azure SignalR Service so broadcasts reach every pod!',
        code: `builder.Services.AddSignalR().AddStackExchangeRedis(redisConn);`,
        takeaway: 'Use gRPC internally and SignalR (+ Redis Backplane) for scaled browser push.',
      },
    ],
    forgeCheck: {
      question: 'Why does a SignalR hub deployed across 4 Kubernetes pods need a Redis Backplane (or Azure SignalR Service)?',
      options: [
        'SignalR cannot open WebSockets without Redis installed',
        'Without a backplane, a message broadcast on Pod 1 only reaches users connected to Pod 1 — not Pods 2, 3, and 4',
        'Redis translates JSON into Protobuf automatically',
      ],
      correctIndex: 1,
      explanation: 'Nailed it! A backplane fans out live events across all pods — you forged the Protobuf Prism!',
    },
    tool: {
      districtId: 'grpc-streaming-hub',
      name: 'Protobuf Prism',
      rarity: 'Rare',
      powerKind: 'fifty-fifty',
      perkTitle: 'Wire Contract Eliminator',
      perkDescription: 'Sharpens 50/50 option elimination across Predict Missions and Cloud Boss Gates.',
      color: '#06B6D4',
    },
  },

  'microservices-mesh': {
    districtId: 'microservices-mesh',
    estimatedMinutes: 2,
    introHook:
      'Split one monolith into 5 services and two nasty bugs immediately appear: **dual-write data loss** between SQL & Kafka, and **cache stampedes** when hot Redis keys expire.',
    cards: [
      {
        heading: '1. The Transactional Outbox Pattern',
        body: 'Calling `db.SaveChangesAsync()` and then `kafka.PublishAsync()` is NOT atomic — a crash in between creates a ghost order! Instead, insert the `Order` AND an `OutboxMessage` row inside **one SQL transaction**, and let a worker relay it reliably.',
        code: `db.Orders.Add(order);
db.OutboxMessages.Add(OutboxMessage.From(evt));
await db.SaveChangesAsync(ct); // 100% atomic!`,
        takeaway: 'Never dual-write SQL + Broker directly; commit state + Outbox row in one DB transaction.',
      },
      {
        heading: '2. Idempotent Inbox & Compensating Sagas',
        body: 'Outbox relays guarantee **at-least-once** delivery, so consumers MUST deduplicate using an Inbox `MessageId` table! For multi-service workflows, use **Sagas** (explicit compensating events like `RefundPayment`) instead of fragile distributed locks.',
        code: `if (await db.ProcessedMessages.AnyAsync(m => m.Id == msg.Id)) return;`,
        takeaway: 'Outbox (at-least-once) + Idempotent Inbox = safe, reliable event-driven microservices.',
      },
      {
        heading: '3. `.NET 9 HybridCache` & Stampede Protection',
        body: 'When a popular Redis key expires under 500 concurrent requests, classic `IDistributedCache` sends all 500 straight to SQL! `.NET 9 HybridCache` pairs L1 RAM + L2 Redis and coalesces concurrent misses into **1 single DB query**.',
        code: `var item = await _hybridCache.GetOrCreateAsync(key, async ct => await LoadAsync(ct));`,
        takeaway: 'Upgrade to `.NET 9 HybridCache` for L1+L2 speed, tag invalidation, and automatic stampede defense.',
      },
    ],
    forgeCheck: {
      question: 'How does the Transactional Outbox prevent lost events when a pod crashes right after committing to Postgres?',
      options: [
        'It commits both the business row and the `OutboxMessage` row in the SAME ACID database transaction, so a relay worker publishes it even after a restart',
        'It disables Postgres WAL logging',
        'It retries inside a `finally` block after the process dies',
      ],
      correctIndex: 0,
      explanation: 'Brilliant! Atomic SQL state + Outbox guarantees zero silent event loss — you forged the Outbox Relay!',
    },
    tool: {
      districtId: 'microservices-mesh',
      name: 'Outbox Relay',
      rarity: 'Epic',
      powerKind: 'bug-scanner',
      perkTitle: 'Distributed Fault Scanner',
      perkDescription: 'Pinpoints dual-write, concurrency, and bug lines instantly inside Bug-Fix Missions!',
      color: '#D946EF',
    },
  },

  'observability-aspire': {
    districtId: 'observability-aspire',
    estimatedMinutes: 2,
    introHook:
      'You can’t fix what you can’t see across 10 microservices. Modern .NET gives you OpenTelemetry natively, `.NET Aspire` for cloud-native orchestration, and `Testcontainers` for bulletproof integration tests.',
    cards: [
      {
        heading: '1. OpenTelemetry & Zero-Alloc `[LoggerMessage]`',
        body: '`ActivitySource.StartActivity(...)` creates distributed spans tied together across HTTP, gRPC, and SQL by W3C `traceparent`. And `[LoggerMessage]` generates compile-time structured logs with **0 bytes allocated** when disabled (never log via `$"..."`!).',
        code: `[LoggerMessage(Level = LogLevel.Information, Message = "Order {Id} done")]
static partial void LogOrderDone(ILogger log, int id);`,
        takeaway: 'Traces (`ActivitySource`) + Metrics (`Meter`) + `[LoggerMessage]` = native zero-bloat observability.',
      },
      {
        heading: '2. `.NET Aspire` & `/alive` vs. `/health` Probes',
        body: '`.NET Aspire` orchestrates Postgres, Redis, and services in C# with a built-in OTel dashboard. `AddServiceDefaults()` keeps **Liveness (`/alive`)** self-only and puts DB/Redis checks in **Readiness (`/health`)** so a brief DB blip never triggers a Kubernetes CrashLoop storm!',
        code: `builder.AddServiceDefaults(); // OTel + Resilience + /health & /alive!`,
        takeaway: 'Never check external DBs in `/alive` Liveness — put dependency checks in `/health` Readiness.',
      },
      {
        heading: '3. `Testcontainers` & `BenchmarkDotNet`',
        body: 'EF Core’s `InMemoryDatabase` skips real SQL rules and constraints. Run `WebApplicationFactory<Program>` against real ephemeral Postgres/Redis containers with **Testcontainers**, and verify allocation wins using **BenchmarkDotNet** (`[MemoryDiagnoser]`).',
        code: `[MemoryDiagnoser]
public class SpanBenchmarks { ... }`,
        takeaway: 'Test against real containerized databases and prove perf claims with BenchmarkDotNet in Release mode.',
      },
    ],
    forgeCheck: {
      question: 'Why should Kubernetes Liveness probes (`/alive`) NOT include a Postgres database health check?',
      options: [
        'Because Postgres cannot respond to HTTP GET',
        'Because a brief Postgres blip would cause Kubernetes to kill and restart every healthy API pod simultaneously (CrashLoop storm)',
        'Because `/alive` only runs in Development mode',
      ],
      correctIndex: 1,
      explanation: 'Principal-level mastery! Keep `/alive` self-only and put DB checks in `/health` — you forged the Legendary OTel Tracer Lens!',
    },
    tool: {
      districtId: 'observability-aspire',
      name: 'OTel Tracer Lens',
      rarity: 'Legendary',
      powerKind: 'hint-boost',
      perkTitle: 'End-to-End Trace X-Ray',
      perkDescription: 'Illuminates architectural clues and distributed root-cause hints across all 16 districts!',
      color: '#FACC15',
    },
  },
};

export const ALL_ARCHITECT_TOOLS: ArchitectTool[] = Object.values(DISTRICT_LESSONS).map(
  (l) => l.tool
);
