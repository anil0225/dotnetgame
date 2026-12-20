import { DistrictId } from '../types/game';

export interface RadarPillar {
  id: string;
  label: string;
  shortLabel: string;
  districts: DistrictId[];
}

export const RADAR_PILLARS: RadarPillar[] = [
  { id: 'types-oop', label: 'Types & OOP', shortLabel: 'Types/OOP', districts: ['type-foundry', 'oop-citadel'] },
  { id: 'generics', label: 'Generics & Collections', shortLabel: 'Generics', districts: ['generics-arena'] },
  { id: 'linq', label: 'LINQ & Queries', shortLabel: 'LINQ', districts: ['linq-factory'] },
  { id: 'async-con', label: 'Async & Concurrency', shortLabel: 'Async/Lock', districts: ['async-harbor', 'concurrency-foundry'] },
  { id: 'di-patterns', label: 'DI & Design Patterns', shortLabel: 'DI/Patterns', districts: ['di-hub', 'design-patterns'] },
  { id: 'clr-gc', label: 'CLR & Garbage Collector', shortLabel: 'CLR/GC', districts: ['clr-gc-island'] },
  { id: 'aspnet-ef', label: 'ASP.NET & EF Core', shortLabel: 'Web/EF', districts: ['aspnet-gateway', 'efcore-vault'] },
  { id: 'perf-aot', label: 'Zero-Alloc & AOT', shortLabel: 'Span/AOT', districts: ['zero-alloc-express'] },
];

export interface DotNetTrap {
  id: string;
  tier: 1 | 2 | 3;
  districtId: DistrictId;
  title: string;
  trapCode: string;
  safeCode: string;
  whyItMatters: string;
}

export const DOTNET_TRAPS: DotNetTrap[] = [
  {
    id: 'trap-1',
    tier: 1,
    districtId: 'type-foundry',
    title: 'Boxing Value Types in Hot Paths',
    trapCode: `object x = count; // Allocates on Heap!\nLog(x);`,
    safeCode: `Log<int>(count); // Reified generic -> 0 B alloc!`,
    whyItMatters: 'Converting `int`/`struct` to `object` or non-generic interfaces allocates a Heap wrapper on every call.',
  },
  {
    id: 'trap-2',
    tier: 1,
    districtId: 'oop-citadel',
    title: 'Method Hiding (`new`) Instead of `override`',
    trapCode: `class Dog : Animal {\n  public new string Speak() => "Woof";\n}`,
    safeCode: `class Dog : Animal {\n  public override string Speak() => "Woof";\n}`,
    whyItMatters: '`new` hides rather than overrides — calling via an `Animal` reference invokes the base method!',
  },
  {
    id: 'trap-3',
    tier: 1,
    districtId: 'generics-arena',
    title: 'Double-Hashing a Dictionary',
    trapCode: `if (dict.ContainsKey(k))\n  return dict[k];`,
    safeCode: `return dict.TryGetValue(k, out var v) ? v : default;`,
    whyItMatters: '`TryGetValue` performs one O(1) hash probe instead of two and avoids race errors.',
  },
  {
    id: 'trap-4',
    tier: 1,
    districtId: 'generics-arena',
    title: 'Linear O(N) Lookup Inside Loops',
    trapCode: `foreach (var id in incoming)\n  if (blockedList.Contains(id)) ... // O(N*M)!`,
    safeCode: `var blocked = blockedList.ToHashSet();\nforeach (var id in incoming)\n  if (blocked.Contains(id)) ... // O(1)!`,
    whyItMatters: '`List<T>.Contains` scans every element; `HashSet<T>` probes buckets in O(1) average time.',
  },
  {
    id: 'trap-5',
    tier: 2,
    districtId: 'linq-factory',
    title: 'Multiple Enumeration of Deferred IEnumerable',
    trapCode: `var q = FetchOrders();\nif (q.Any()) foreach (var o in q) ...`,
    safeCode: `var list = FetchOrders().ToList();\nif (list.Count > 0) foreach (var o in list) ...`,
    whyItMatters: 'Enumerating a deferred iterator twice re-runs the entire producer/query twice!',
  },
  {
    id: 'trap-6',
    tier: 2,
    districtId: 'linq-factory',
    title: 'Using `.Count() > 0` Instead of `.Any()`',
    trapCode: `if (stream.Count() > 0) ... // Walks EVERY item!`,
    safeCode: `if (stream.Any()) ... // Stops on item #1!`,
    whyItMatters: '`.Count()` on a non-collection iterator iterates the entire sequence; `.Any()` short-circuits immediately.',
  },
  {
    id: 'trap-7',
    tier: 2,
    districtId: 'async-harbor',
    title: 'Sync-Over-Async Blocking (`.Result` / `.Wait()`)',
    trapCode: `var user = _api.GetUserAsync().Result; // Blocks thread!`,
    safeCode: `var user = await _api.GetUserAsync(ct); // Frees thread!`,
    whyItMatters: 'Blocking ThreadPool threads during I/O causes severe ThreadPool starvation and UI deadlocks.',
  },
  {
    id: 'trap-8',
    tier: 2,
    districtId: 'async-harbor',
    title: 'Process-Crashing `async void` Methods',
    trapCode: `async void SyncData() { await SendAsync(); }`,
    safeCode: `async Task SyncDataAsync(CancellationToken ct) { await SendAsync(ct); }`,
    whyItMatters: 'Exceptions inside `async void` cannot be caught by callers and crash the entire .NET process.',
  },
  {
    id: 'trap-9',
    tier: 2,
    districtId: 'di-hub',
    title: 'Captive Dependency (Scoped Inside Singleton)',
    trapCode: `services.AddSingleton<Worker>(); // injects Scoped DbContext!`,
    safeCode: `// Inject IServiceScopeFactory in Singleton:\nusing var s = _factory.CreateScope();\nvar db = s.ServiceProvider.GetRequiredService<AppDbContext>();`,
    whyItMatters: 'Traps a non-thread-safe Scoped `DbContext` alive for the entire app lifetime.',
  },
  {
    id: 'trap-10',
    tier: 2,
    districtId: 'design-patterns',
    title: 'Global Static Singleton Anti-Pattern',
    trapCode: `public static Cache Instance = new(); // Hard to mock!`,
    safeCode: `builder.Services.AddSingleton<ICache, MemoryCache>();`,
    whyItMatters: 'DI-managed Singletons remain testable, mockable, and properly disposed on shutdown.',
  },
  {
    id: 'trap-11',
    tier: 3,
    districtId: 'clr-gc-island',
    title: 'Allocating >= 85 KB Buffers Repeatedly (LOH Churn)',
    trapCode: `var buf = new byte[100_000]; // Hits LOH -> Gen 2 pauses!`,
    safeCode: `var buf = ArrayPool<byte>.Shared.Rent(100_000);\ntry { Use(buf.AsSpan(0, 100_000)); }\nfinally { ArrayPool<byte>.Shared.Return(buf); }`,
    whyItMatters: 'Buffers >= 85,000 bytes land on the LOH and trigger expensive full Gen 2 GC collections.',
  },
  {
    id: 'trap-12',
    tier: 3,
    districtId: 'clr-gc-island',
    title: 'Calling `throw ex;` Instead of `throw;`',
    trapCode: `catch (Exception ex) { Log(ex); throw ex; } // Resets stack trace!`,
    safeCode: `catch (Exception ex) { Log(ex); throw; } // Preserves origin!`,
    whyItMatters: '`throw ex;` erases the original line numbers from the stack trace, hiding the root cause.',
  },
  {
    id: 'trap-13',
    tier: 3,
    districtId: 'concurrency-foundry',
    title: 'Trying to `await` Inside `lock` / Unbounded Queues',
    trapCode: `lock (_obj) { await SaveAsync(); } // Compile error!\nChannel.CreateUnbounded<Job>(); // OOM risk!`,
    safeCode: `await _sem.WaitAsync(ct);\ntry { await SaveAsync(); } finally { _sem.Release(); }\nChannel.CreateBounded<Job>(1000);`,
    whyItMatters: 'Use `SemaphoreSlim(1,1)` for async mutual exclusion and bounded `Channel<T>` for backpressure.',
  },
  {
    id: 'trap-14',
    tier: 3,
    districtId: 'aspnet-gateway',
    title: 'Disposing `new HttpClient()` Per Request',
    trapCode: `using var http = new HttpClient(); // Socket exhaustion!`,
    safeCode: `var http = _httpClientFactory.CreateClient("api");`,
    whyItMatters: 'Leaves TCP sockets stuck in `TIME_WAIT` for ~240s, exhausting ephemeral ports under load.',
  },
  {
    id: 'trap-15',
    tier: 3,
    districtId: 'aspnet-gateway',
    title: 'Registering `UseAuthorization` Before `UseAuthentication`',
    trapCode: `app.UseAuthorization();\napp.UseAuthentication(); // User is still anonymous!`,
    safeCode: `app.UseAuthentication();\napp.UseAuthorization();`,
    whyItMatters: 'Authentication must parse the token/cookie into `HttpContext.User` before Authorization checks policies.',
  },
  {
    id: 'trap-16',
    tier: 3,
    districtId: 'efcore-vault',
    title: 'Materializing Entire SQL Table Before Filtering',
    trapCode: `var all = await db.Users.ToListAsync();\nreturn all.Where(u => u.IsAdmin); // Downloads 2M rows!`,
    safeCode: `return await db.Users.AsNoTracking()\n  .Where(u => u.IsAdmin).ToListAsync(ct);`,
    whyItMatters: 'Always keep `.Where()` on `IQueryable` BEFORE `.ToListAsync()` so SQL filters on the DB server.',
  },
  {
    id: 'trap-17',
    tier: 3,
    districtId: 'zero-alloc-express',
    title: 'Double-Awaiting a `ValueTask<T>`',
    trapCode: `var vt = GetCachedAsync();\nvar a = await vt; var b = await vt; // Undefined behavior!`,
    safeCode: `var result = await GetCachedAsync(); // Await strictly once!`,
    whyItMatters: 'Pooled `ValueTask<T>` instances recycle immediately after the first `await` — never await twice.',
  },
  {
    id: 'trap-18',
    tier: 3,
    districtId: 'zero-alloc-express',
    title: 'Reflection Serialization Under Native AOT',
    trapCode: `JsonSerializer.Serialize(dto); // Slow & breaks AOT trimming!`,
    safeCode: `JsonSerializer.Serialize(dto, AppJsonContext.Default.OrderDto);`,
    whyItMatters: 'Roslyn `[JsonSerializable]` Source Generators emit fast, zero-reflection code compatible with Native AOT.',
  },
];
