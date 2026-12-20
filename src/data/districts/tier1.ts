import { DistrictDefinition } from '../../types/game';

export const TIER_1_DISTRICTS: DistrictDefinition[] = [
  {
    id: 'type-foundry',
    order: 1,
    tier: 1,
    name: 'Type Foundry',
    subtitle: 'Value vs. Reference, Records & Nullability',
    accentColor: '#22D3EE',
    position: [-10.5, 0, 7.2],
    prerequisites: [],
    summary:
      'Master how .NET stores structs on the Stack versus classes on the Managed Heap, why boxing allocates, and how records + nullable reference types prevent classic bugs.',
    memoryPalaceAnchor:
      'Picture the glowing cyan Stack Press stamping solid value cubes directly in your hand, while the violet Heap Orb floats overhead tethered by a pointer beam.',
    simulatorCode: `struct Point { public int X, Y; }
class User { public string Name = ""; }
record Order(int Id, decimal Total);

void Run() {
  Point p1 = new() { X = 10, Y = 20 };
  Point p2 = p1; p2.X = 99;           // Value copy!
  User u1 = new() { Name = "Ada" };
  User u2 = u1; u2.Name = "Grace";    // Shared Heap ref!
  object boxed = p1;                  // Boxing -> Heap alloc!
  Order o2 = new Order(1, 50m) with { Total = 75m };
}`,
    simulatorSteps: [
      {
        id: 'tf-1',
        title: 'Allocate Value Type on Stack',
        activeLines: [6],
        narrative:
          '`Point` is a `struct` (value type). The CLR places `p1` directly inside the current Stack frame — zero Heap allocation and zero GC overhead.',
        memoryInspector: [
          { label: 'Stack: p1', value: '{ X: 10, Y: 20 }', tone: 'cyan' },
          { label: 'Heap Allocs', value: '0 bytes', tone: 'emerald' },
        ],
        visualCue: 'stack-value',
      },
      {
        id: 'tf-2',
        title: 'Copy-By-Value Independence',
        activeLines: [7],
        narrative:
          'Assigning `p2 = p1` copies the raw bytes into a brand-new Stack block. Mutating `p2.X = 99` leaves `p1.X` untouched at `10`.',
        memoryInspector: [
          { label: 'Stack: p1', value: '{ X: 10, Y: 20 }', tone: 'cyan' },
          { label: 'Stack: p2', value: '{ X: 99, Y: 20 }', tone: 'cyan' },
        ],
        visualCue: 'stack-copy',
      },
      {
        id: 'tf-3',
        title: 'Reference Type & Shared Pointer',
        activeLines: [8, 9],
        narrative:
          '`User` is a `class` (reference type). The object lives on the Managed Heap; `u1` and `u2` on the Stack both hold the same memory address. Changing `u2.Name` mutates `u1.Name` too!',
        memoryInspector: [
          { label: 'Stack: u1 & u2', value: 'ptr -> 0x4A20', tone: 'purple' },
          { label: 'Heap @ 0x4A20', value: 'User { Name: "Grace" }', tone: 'amber' },
        ],
        visualCue: 'heap-shared',
      },
      {
        id: 'tf-4',
        title: 'Boxing Allocates on the Heap',
        activeLines: [10],
        narrative:
          'Assigning a `struct` to `object` wraps it inside a Heap object header (boxing). In hot loops, hidden boxing causes unexpected GC pressure!',
        memoryInspector: [
          { label: 'Heap @ 0x4A80', value: 'Boxed<Point>(10, 20)', tone: 'rose' },
          { label: 'Perf Warning', value: 'Heap allocation + type tag', tone: 'rose' },
        ],
        visualCue: 'boxing',
      },
      {
        id: 'tf-5',
        title: 'Non-Destructive Record Mutation',
        activeLines: [11],
        narrative:
          '`record` gives value-based equality (`==` compares properties, not pointers) and `with` expressions that clone immutably without corrupting shared state.',
        memoryInspector: [
          { label: 'o2 (Record)', value: 'Order(1, 75m)', tone: 'emerald' },
          { label: 'Equality', value: 'Structural (value-based)', tone: 'emerald' },
        ],
        visualCue: 'record-clone',
      },
    ],
    missions: [
      {
        id: 'tf-m1',
        kind: 'predict',
        title: 'Stack Copy vs. Shared Reference',
        prompt: 'What does this C# snippet print to the console?',
        code: `struct Counter { public int Val; }
class Box { public int Val; }

var c1 = new Counter { Val = 5 };
var c2 = c1; c2.Val = 99;

var b1 = new Box { Val = 5 };
var b2 = b1; b2.Val = 99;

Console.WriteLine($"{c1.Val}, {b1.Val}");`,
        options: ['5, 5', '99, 99', '5, 99', '99, 5'],
        correctIndex: 2,
        explanation:
          '`Counter` is a `struct` so `c2` is an independent copy (`c1.Val` stays `5`). `Box` is a `class` so `b1` and `b2` point to the same Heap instance (`b1.Val` becomes `99`).',
        xp: 120,
      },
      {
        id: 'tf-m2',
        kind: 'fill-blank',
        title: 'Immutable Value-Equality DTO',
        prompt:
          'Complete this modern C# DTO so two instances with identical data compare equal, and create an updated copy with `Price = 29m`.',
        codeTemplate: `public {{0}} Product(string Sku, decimal Price);

var p1 = new Product("DN-1", 19m);
var p2 = p1 {{1}} { Price = 29m };`,
        blanks: [
          { answer: 'record', hint: 'Reference type with built-in value equality' },
          { answer: 'with', hint: 'Non-destructive mutation keyword' },
        ],
        tokenBank: ['record', 'class', 'with', 'clone', 'static', 'ref'],
        explanation:
          '`record` auto-generates structural `Equals`, `GetHashCode`, and a copy constructor that powers the `with` expression.',
        xp: 130,
      },
      {
        id: 'tf-m3',
        kind: 'bug-fix',
        title: 'Eliminate Hidden Boxing & Null Crash',
        prompt:
          'Click the line causing an unnecessary Heap boxing allocation in a high-frequency metrics loop, then choose the best fix.',
        codeLines: [
          'int totalRequests = 0;',
          'void RecordMetric(int count) {',
          '  object boxedCount = count;',
          '  Console.WriteLine($"Count: {boxedCount}");',
          '}',
        ],
        bugLineIndex: 2,
        fixes: [
          {
            code: '  int typedCount = count; // Keep as value type',
            label: 'Keep as strongly-typed `int` (zero boxing)',
            isCorrect: true,
          },
          {
            code: '  dynamic boxedCount = count;',
            label: 'Switch `object` to `dynamic`',
            isCorrect: false,
          },
          {
            code: '  ValueType boxedCount = count;',
            label: 'Cast to `ValueType` base class',
            isCorrect: false,
          },
        ],
        explanation:
          'Both `object`, `dynamic`, and `ValueType` are reference types, so assigning an `int` to them boxes it onto the Heap. Keeping it as `int` avoids every allocation.',
        xp: 140,
      },
    ],
    recallCards: [
      {
        id: 'tf-r1',
        districtId: 'type-foundry',
        question: 'When does boxing happen in .NET, and why does it hurt hot-path performance?',
        answer:
          'Boxing occurs when a value type (`struct`/`int`) is converted to `object` or an interface it implements. The CLR allocates a wrapper on the Managed Heap, increasing GC pressure.',
        memoryHook: 'Type Foundry: Lifting a Stack cube up onto the Heap platform costs a Heap ticket.',
      },
      {
        id: 'tf-r2',
        districtId: 'type-foundry',
        question: 'What is the key difference between `class` and `record` equality?',
        answer:
          '`class` defaults to reference equality (same Heap address). `record` generates value-based equality comparing every property, plus supports `with` cloning.',
        memoryHook: 'Two identical blueprints stamped by `record` match even at different Heap addresses.',
      },
      {
        id: 'tf-r3',
        districtId: 'type-foundry',
        question: 'Do C# Nullable Reference Types (`string?`) add runtime null checks automatically?',
        answer:
          'No! NRTs are compile-time flow analysis warnings. At runtime a `string` can still be null from interop or JSON unless you guard with `ArgumentNullException.ThrowIfNull`.',
        memoryHook: 'The `?` is a compiler blueprint warning lamp, not a runtime force-field.',
      },
    ],
    codex: [
      {
        heading: 'Stack vs. Heap Mental Model',
        bullets: [
          'Value types (`int`, `bool`, `DateTime`, `struct`, `record struct`) copy their data on assignment.',
          'Reference types (`class`, `record`, `string`, arrays) copy only the pointer; the object lives on the Managed Heap.',
          'Use `readonly record struct` for tiny (<= 16 bytes) immutable value objects.',
        ],
        snippet: `public readonly record struct Money(decimal Amount, string Currency);`,
      },
      {
        heading: 'Null Safety in Modern C#',
        bullets: [
          'Enable `<Nullable>enable</Nullable>` in `.csproj` to turn `NullReferenceException` into compiler warnings.',
          'Use `??` (null-coalescing), `?.` (null-conditional), and `ArgumentNullException.ThrowIfNull(arg)`.',
        ],
      },
    ],
  },

  {
    id: 'oop-citadel',
    order: 2,
    tier: 1,
    name: 'OOP Citadel',
    subtitle: 'Interfaces, Polymorphism & Pattern Matching',
    accentColor: '#8B5CF6',
    position: [-3.5, 0.2, 8.6],
    prerequisites: ['type-foundry'],
    summary:
      'Design clean abstractions with interfaces, `virtual`/`override`, `sealed` performance wins, and expressive C# switch pattern matching.',
    memoryPalaceAnchor:
      'Imagine the Citadel Arch routing a single glowing interface pulse into specialized concrete towers — while `sealed` locks a tower for direct devirtualized jump.',
    simulatorCode: `interface INotifier { void Send(string msg); }
sealed class EmailNotifier : INotifier {
  public void Send(string msg) => Log("SMTP: " + msg);
}
sealed class PushNotifier : INotifier {
  public void Send(string msg) => Log("PUSH: " + msg);
}
string Route(object evt) => evt switch {
  INotifier n => "Dispatch via vtable",
  string { Length: > 0 } s => $"Raw: {s}",
  _ => "Ignored"
};`,
    simulatorSteps: [
      {
        id: 'oop-1',
        title: 'Define Interface Contract',
        activeLines: [1],
        narrative:
          'An `interface` defines *what* a component can do without coupling callers to *how* it works. Callers depend on `INotifier`, never concrete SMTP or Push details.',
        memoryInspector: [
          { label: 'Contract', value: 'INotifier.Send(string)', tone: 'purple' },
          { label: 'Coupling', value: 'Decoupled abstraction', tone: 'emerald' },
        ],
        visualCue: 'interface-arch',
      },
      {
        id: 'oop-2',
        title: 'Polymorphic Dispatch via Method Table',
        activeLines: [2, 3, 5, 6],
        narrative:
          'At runtime, the CLR checks the object’s MethodTable (vtable) to dispatch `Send()` to either `EmailNotifier` or `PushNotifier` dynamically.',
        memoryInspector: [
          { label: 'Dispatch', value: 'Dynamic vtable lookup', tone: 'cyan' },
          { label: 'Targets', value: 'EmailNotifier | PushNotifier', tone: 'purple' },
        ],
        visualCue: 'polymorphic-route',
      },
      {
        id: 'oop-3',
        title: 'Sealed Devirtualization Boost',
        activeLines: [2, 5],
        narrative:
          'Marking concrete leaf classes `sealed` guarantees no subclass can override them, letting the .NET JIT devirtualize and inline method calls!',
        memoryInspector: [
          { label: 'JIT Optimization', value: 'Devirtualized + Inlined', tone: 'emerald' },
          { label: 'Safety', value: 'Prevents fragile inheritance', tone: 'cyan' },
        ],
        visualCue: 'sealed-boost',
      },
      {
        id: 'oop-4',
        title: 'Modern Pattern Matching Prism',
        activeLines: [8, 9, 10, 11],
        narrative:
          'C# `switch` expressions inspect runtime type AND property shapes (`string { Length: > 0 }`) concisely with compiler exhaustiveness checks.',
        memoryInspector: [
          { label: 'Pattern', value: 'Type + Property + Discard (_)', tone: 'amber' },
          { label: 'Readability', value: 'No ugly `as`/`is` cast chains', tone: 'emerald' },
        ],
        visualCue: 'pattern-prism',
      },
    ],
    missions: [
      {
        id: 'oop-m1',
        kind: 'predict',
        title: 'Virtual vs. Hiding (`new`) Trap',
        prompt: 'What does this code print when `Dog` uses `new` instead of `override`?',
        code: `class Animal { public virtual string Speak() => "..."; }
class Dog : Animal { public new string Speak() => "Woof"; }

Animal pet = new Dog();
Console.WriteLine(pet.Speak());`,
        options: ['Woof', '...', 'Compile error', 'Runtime InvalidCastException'],
        correctIndex: 1,
        explanation:
          '`new` hides the base method instead of overriding the vtable slot. Calling `Speak()` through an `Animal` reference invokes `Animal.Speak()` ("..."). Always use `override` for polymorphism!',
        xp: 130,
      },
      {
        id: 'oop-m2',
        kind: 'fill-blank',
        title: 'Property Pattern Matching',
        prompt: 'Complete the switch expression to apply a 20% discount for VIP orders over $100.',
        codeTemplate: `decimal Discount(Order o) => o {{0}} {
  { IsVip: true, Total: > 100m } => o.Total * 0.20m,
  {{1}} => 0m
};`,
        blanks: [
          { answer: 'switch', hint: 'Expression matching keyword' },
          { answer: '_', hint: 'Discard / default arm wildcard' },
        ],
        tokenBank: ['switch', 'match', '_', 'default', 'case', 'when'],
        explanation:
          'C# `switch` expressions use property patterns `{ Prop: pattern }` and `_` as the exhaustive catch-all discard.',
        xp: 130,
      },
      {
        id: 'oop-m3',
        kind: 'bug-fix',
        title: 'Fix Broken Polymorphism',
        prompt: 'Click the line that prevents `StripeGateway` from being overridden cleanly via `PaymentGateway` polymorphism.',
        codeLines: [
          'abstract class PaymentGateway {',
          '  public string Charge(decimal amt) => "Base";',
          '}',
          'sealed class StripeGateway : PaymentGateway {',
          '  public override string Charge(decimal amt) => $"Stripe:{amt}";',
          '}',
        ],
        bugLineIndex: 1,
        fixes: [
          {
            code: '  public abstract string Charge(decimal amt);',
            label: 'Make `Charge` `abstract` (or `virtual`) so subclasses can override it',
            isCorrect: true,
          },
          {
            code: '  public static string Charge(decimal amt) => "Base";',
            label: 'Make `Charge` `static`',
            isCorrect: false,
          },
          {
            code: '  private string Charge(decimal amt) => "Base";',
            label: 'Make `Charge` `private`',
            isCorrect: false,
          },
        ],
        explanation:
          'In C#, methods are non-virtual by default. A subclass can only `override` a base member marked `virtual`, `abstract`, or `override`.',
        xp: 140,
      },
    ],
    recallCards: [
      {
        id: 'oop-r1',
        districtId: 'oop-citadel',
        question: 'Why do modern .NET teams mark concrete classes `sealed` by default?',
        answer:
          'It prevents unintended fragile inheritance hierarchies AND lets the .NET JIT devirtualize interface/virtual calls and inline them for faster execution.',
        memoryHook: 'OOP Citadel: Sealing a tower bolts its door so the JIT takes a direct express tunnel.',
      },
      {
        id: 'oop-r2',
        districtId: 'oop-citadel',
        question: 'What is the difference between `override` and `new` on a derived method?',
        answer:
          '`override` replaces the virtual table entry so base-type references call the derived method. `new` hides it — base-type references still call the base method.',
        memoryHook: '`override` rewires the Citadel switchboard; `new` just hangs a new sign outside.',
      },
      {
        id: 'oop-r3',
        districtId: 'oop-citadel',
        question: 'When should you prefer an `interface` over an `abstract class`?',
        answer:
          'Use an `interface` for capabilities/contracts (a type can implement many) and mocking/DI. Use an `abstract class` only when tightly related types share core state and invariants.',
        memoryHook: 'Interfaces are plug-in sockets; abstract classes are shared structural skeletons.',
      },
    ],
    codex: [
      {
        heading: 'Polymorphism & Sealing Rules',
        bullets: [
          'C# methods are non-virtual by default; opt in explicitly with `virtual` or `abstract`.',
          'Prefer composition + interfaces over deep inheritance chains.',
          'Mark leaf classes `sealed` for both cleaner design and JIT devirtualization.',
        ],
      },
      {
        heading: 'Modern Pattern Matching',
        bullets: [
          'Combine type patterns, relational patterns (`> 100`), property patterns (`{ Status: "Paid" }`), and list patterns (`[first, .., last]`).',
        ],
        snippet: `bool IsValidHeader(byte[] bytes) => bytes is [0x89, 0x50, ..];`,
      },
    ],
  },

  {
    id: 'generics-arena',
    order: 3,
    tier: 1,
    name: 'Generics & Collections Arena',
    subtitle: '<T>, Variance, Delegates & Hash Buckets',
    accentColor: '#6366F1',
    position: [3.8, 0.2, 8.6],
    prerequisites: ['oop-citadel'],
    summary:
      'Understand reified .NET generics (no boxing!), `Func`/`Action`/events, `List<T>` array growth, and how `Dictionary<K,V>` achieves O(1) lookups.',
    memoryPalaceAnchor:
      'Visualize the Arena’s `<T>` Casting Press stamping specialized machine code for `int` vs `string`, feeding keys straight into glowing `Dictionary` hash-bucket chutes.',
    simulatorCode: `class Cache<T> where T : class {
  private readonly Dictionary<string, T> _map = new();
  public event Action<string>? OnMiss;

  public T GetOrAdd(string key, Func<T> factory) {
    if (_map.TryGetValue(key, out var val)) return val;
    OnMiss?.Invoke(key);
    return _map[key] = factory();
  }
}`,
    simulatorSteps: [
      {
        id: 'gen-1',
        title: 'Reified Generics & Constraints',
        activeLines: [1],
        narrative:
          'Unlike Java type erasure, .NET preserves `<T>` at runtime! For value types (`List<int>`), the JIT compiles specialized native code with zero boxing. `where T : class` restricts `T` to reference types.',
        memoryInspector: [
          { label: 'JIT Specialization', value: 'Reified type metadata', tone: 'purple' },
          { label: 'Constraint', value: 'where T : class', tone: 'cyan' },
        ],
        visualCue: 'generic-mold',
      },
      {
        id: 'gen-2',
        title: 'O(1) Dictionary Hash Lookup',
        activeLines: [2, 6],
        narrative:
          '`TryGetValue` hashes `key.GetHashCode()`, mods it into a bucket index, and checks `Equals` — finding the item in O(1) average time without a second lookup.',
        memoryInspector: [
          { label: 'Lookup Cost', value: 'O(1) single hash probe', tone: 'emerald' },
          { label: 'Bucket Route', value: 'hash(key) % buckets.Length', tone: 'cyan' },
        ],
        visualCue: 'hash-bucket',
      },
      {
        id: 'gen-3',
        title: 'Events & Func<T> Delegates',
        activeLines: [3, 5, 7, 8],
        narrative:
          '`Action<string>` returns void; `Func<T>` returns `T`. Using `OnMiss?.Invoke(key)` safely fires subscribed listeners only when someone is listening.',
        memoryInspector: [
          { label: 'Delegate', value: 'Func<T> lazy factory', tone: 'amber' },
          { label: 'Event Safety', value: 'Null-conditional ?.Invoke', tone: 'emerald' },
        ],
        visualCue: 'delegate-pulse',
      },
      {
        id: 'gen-4',
        title: 'Covariance (out) vs Contravariance (in)',
        activeLines: [1, 5],
        narrative:
          'Remember: `IEnumerable<out T>` only *outputs* `T`, so `IEnumerable<Dog>` can be used as `IEnumerable<Animal>`. `Action<in T>` only *accepts* `T`, so `Action<Animal>` works as `Action<Dog>`!',
        memoryInspector: [
          { label: 'out T (Covariant)', value: 'Producer: Dog -> Animal', tone: 'cyan' },
          { label: 'in T (Contravariant)', value: 'Consumer: Animal -> Dog', tone: 'purple' },
        ],
        visualCue: 'variance-flow',
      },
    ],
    missions: [
      {
        id: 'gen-m1',
        kind: 'predict',
        title: 'List<T> vs. Dictionary<K,V> Performance',
        prompt:
          'You need to check whether 50,000 incoming user IDs exist in a set of 100,000 blocked IDs. Which collection avoids an O(N*M) slowdown?',
        code: `// Lookup called 50,000 times inside a hot loop:
bool isBlocked = blockedIds.Contains(userId);`,
        options: [
          'List<Guid> — contiguous memory makes Contains O(1)',
          'HashSet<Guid> — hash bucket lookup makes Contains O(1) average',
          'LinkedList<Guid> — pointer traversal is O(1)',
          'Queue<Guid> — FIFO lookup is O(1)',
        ],
        correctIndex: 1,
        explanation:
          '`List<T>.Contains` scans linearly in O(N). `HashSet<T>` hashes the `Guid` directly to a bucket for O(1) average lookup!',
        xp: 130,
      },
      {
        id: 'gen-m2',
        kind: 'fill-blank',
        title: 'Generic Constraint & Func Delegate',
        prompt:
          'Constrain `T` to have a parameterless constructor and accept a predicate delegate returning `bool`.',
        codeTemplate: `public T CreateIf<T>({{0}}<bool> shouldCreate) where T : {{1}} {
  return shouldCreate() ? new T() : default!;
}`,
        blanks: [
          { answer: 'Func', hint: 'Built-in delegate that returns a value' },
          { answer: 'new()', hint: 'Constraint requiring a public parameterless constructor' },
        ],
        tokenBank: ['Func', 'Action', 'new()', 'struct', 'class', 'Predicate'],
        explanation:
          '`Func<bool>` represents a delegate taking 0 parameters and returning `bool`; `where T : new()` allows calling `new T()` inside the generic method.',
        xp: 140,
      },
      {
        id: 'gen-m3',
        kind: 'bug-fix',
        title: 'Stop Double-Hashing a Dictionary',
        prompt:
          'Click the inefficient lookup pattern that hashes the key twice, and pick the idiomatic .NET single-probe fix.',
        codeLines: [
          'Dictionary<string, int> scores = new();',
          'int GetScore(string player) {',
          '  if (scores.ContainsKey(player)) return scores[player];',
          '  return 0;',
          '}',
        ],
        bugLineIndex: 2,
        fixes: [
          {
            code: '  return scores.TryGetValue(player, out var s) ? s : 0;',
            label: 'Use `TryGetValue` for a single hash lookup',
            isCorrect: true,
          },
          {
            code: '  return scores.Keys.Contains(player) ? scores[player] : 0;',
            label: 'Check `scores.Keys.Contains` first',
            isCorrect: false,
          },
          {
            code: '  return scores.FirstOrDefault(kv => kv.Key == player).Value;',
            label: 'Use LINQ `FirstOrDefault`',
            isCorrect: false,
          },
        ],
        explanation:
          '`ContainsKey` + indexer hashes and probes the bucket table twice. `TryGetValue` performs a single O(1) lookup (and is also safer against concurrent edits).',
        xp: 140,
      },
    ],
    recallCards: [
      {
        id: 'gen-r1',
        districtId: 'generics-arena',
        question: 'Why does `List<int>` avoid boxing in .NET whereas old `ArrayList` boxed every integer?',
        answer:
          '.NET generics are reified at runtime: the JIT generates a dedicated `List<int>` backed by an `int[]` directly, storing raw 4-byte integers with zero Heap wrappers.',
        memoryHook: 'Generics Arena: The `<T>` mold casts solid native `int` rails instead of wrapping each one in an `object` box.',
      },
      {
        id: 'gen-r2',
        districtId: 'generics-arena',
        question: 'What happens if you mutate a field used in `GetHashCode()` while an object is a key in a `Dictionary<K,V>`?',
        answer:
          'The key becomes "lost" inside the wrong hash bucket — future lookups hash to a different bucket and fail to find it! Always use immutable keys.',
        memoryHook: 'Changing a key’s hash moves its chute address while the item stays trapped in the old bucket.',
      },
      {
        id: 'gen-r3',
        districtId: 'generics-arena',
        question: 'What is the quick mnemonic for `out` vs `in` generic variance?',
        answer:
          '`out` = Output / Producer (Covariant, e.g. `IEnumerable<out T>`). `in` = Input / Consumer (Contravariant, e.g. `Action<in T>`).',
        memoryHook: 'Values flow OUT of covariant interfaces and IN to contravariant delegates.',
      },
    ],
    codex: [
      {
        heading: 'Collection Cheat Sheet',
        bullets: [
          '`List<T>`: O(1) index, amortized O(1) `Add` (doubles backing array on resize — pass initial `capacity` when known!).',
          '`Dictionary<K,V>` / `HashSet<T>`: O(1) avg lookup; prefer `TryGetValue` and immutable keys.',
          '`FrozenDictionary<K,V>` (.NET 8+): Read-only dictionary optimized for ultra-fast static lookups.',
        ],
      },
      {
        heading: 'Delegates & Events',
        bullets: [
          '`Action<T1, T2>` returns `void`; `Func<T1, TResult>` returns `TResult` (last type param).',
          'Always unsubscribe (`-=`) long-lived event handlers to prevent memory leaks!',
        ],
      },
    ],
  },
];
