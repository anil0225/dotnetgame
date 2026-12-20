# DotNetQuest 3D — The .NET Runtime Memory Palace

An interactive 3D visual game designed to teach **.NET and C# from foundations to senior production internals** and help concepts stick long-term using spatial memory anchors and **SM-2 spaced repetition**.

Built 100% static for **GitHub Pages** with local-first progress and portable, integrity-checked cross-device snapshots.

## 12 Playable 3D Districts

### Tier 1 — Foundations
1. **Type Foundry** — Value vs. Reference types, `struct` / `class` / `record`, boxing/unboxing, nullable reference types
2. **OOP Citadel** — Interfaces, polymorphism, `sealed` JIT devirtualization, pattern matching
3. **Generics & Collections Arena** — Reified `<T>`, constraints, `in`/`out` variance, `Func`/`Action`/events, `Dictionary<K,V>` hash buckets

### Tier 2 — Modern .NET & Architecture
4. **LINQ Factory** — Deferred execution conveyor, streaming vs. `ToList()`, `IEnumerable<T>` vs. `IQueryable<T>`
5. **Async Harbor** — `async`/`await` state machines, ThreadPool scalability, `Task.WhenAll`, `CancellationToken`
6. **DI Hub** — `Transient`, `Scoped`, and `Singleton` lifetimes + Captive Dependency bug detection
7. **Design Patterns Studio** — Idiomatic .NET Strategy, Decorator, Factory, Builder, Observer & Chain of Responsibility

### Tier 3 — Runtime Internals, Production Backend & Performance
8. **CLR Stack & GC Island** — Call stack, Managed Heap Gen 0/1/2 + LOH (`>= 85 KB`), GC sweep/compaction, `IDisposable`/`using`
9. **Concurrency & Channels Foundry** — Race conditions, `Interlocked`, `.NET 9 Lock`, `SemaphoreSlim`, bounded `System.Threading.Channels`
10. **ASP.NET Core Gateway** — Russian-doll middleware pipeline, short-circuiting, `IHttpClientFactory`, `IOptionsMonitor<T>`
11. **EF Core Data Vault** — Change Tracker state machine, N+1 query trap, `.AsNoTracking()`, `ExecuteUpdateAsync`
12. **Zero-Alloc Express** — `Span<T>`, `Memory<T>`, `ArrayPool<T>`, `ValueTask<T>`, Source Generators & Native AOT

## Local-First Persistence & Cross-Device Resume
- Progress auto-saves to `localStorage`.
- Click **Snapshot** in the top bar to:
  - **Download** a versioned, checksum-verified `.json` snapshot file (`dotnetquest-snapshot-*.json`), OR
  - **Copy** a compact `DNQ1:...` sync code for fast phone ↔ laptop transfer.
- Upload or paste on any other device to preview a **side-by-side diff** and choose **Smart Merge** (combines best progress and newest SM-2 schedules from both devices) or **Replace**.

## Run Locally

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
1. Push this repo to GitHub on the `main` branch.
2. In your repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Every push to `main` automatically builds and deploys via `.github/workflows/deploy.yml`.
