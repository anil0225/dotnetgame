import { DistrictDefinition, DistrictId, PlacementQuestion, RecallCard } from '../../types/game';
import { TIER_1_DISTRICTS } from './tier1';
import { TIER_2_DISTRICTS } from './tier2';
import { TIER_3_DISTRICTS } from './tier3';
import { TIER_4_DISTRICTS } from './tier4';

export const DISTRICTS: DistrictDefinition[] = [
  ...TIER_1_DISTRICTS,
  ...TIER_2_DISTRICTS,
  ...TIER_3_DISTRICTS,
  ...TIER_4_DISTRICTS,
];

export const DISTRICT_MAP: Record<DistrictId, DistrictDefinition> = DISTRICTS.reduce(
  (acc, d) => {
    acc[d.id] = d;
    return acc;
  },
  {} as Record<DistrictId, DistrictDefinition>
);

export const ALL_DISTRICT_IDS: DistrictId[] = DISTRICTS.map((d) => d.id);

export const ALL_RECALL_CARDS: RecallCard[] = DISTRICTS.flatMap((d) => d.recallCards);

export const RECALL_CARD_MAP: Record<string, RecallCard> = ALL_RECALL_CARDS.reduce(
  (acc, card) => {
    acc[card.id] = card;
    return acc;
  },
  {} as Record<string, RecallCard>
);

export const TIER_META = {
  1: {
    name: 'Tier 1: Foundations',
    tagline: 'C# Type System, OOP, Generics & Collections',
    color: '#22D3EE',
  },
  2: {
    name: 'Tier 2: Modern .NET & Patterns',
    tagline: 'LINQ, Async/Await, DI & Design Patterns',
    color: '#A855F7',
  },
  3: {
    name: 'Tier 3: Internals & Production',
    tagline: 'CLR/GC, Concurrency, ASP.NET, EF Core & Zero-Alloc',
    color: '#F43F5E',
  },
  4: {
    name: 'Tier 4: Distributed Cloud & Mesh',
    tagline: 'Resilience, gRPC/SignalR, Microservices/Outbox & Aspire/OTel',
    color: '#EC4899',
  },
} as const;

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pq-1',
    tier: 1,
    prompt: 'Assigning a `struct` to a second variable (`p2 = p1`) and mutating `p2.X` affects `p1.X`:',
    options: [
      'True — both point to the same Heap instance',
      'False — structs are value types copied by value',
      'Only if the struct has a constructor',
      'Causes a compile error',
    ],
    correctIndex: 1,
    explanation: 'Value types (`struct`) copy raw data on assignment, so `p1` and `p2` are independent.',
  },
  {
    id: 'pq-2',
    tier: 1,
    prompt: 'Which collection gives O(1) average lookup for checking if a `Guid` exists in 100k items?',
    options: ['List<Guid>', 'LinkedList<Guid>', 'HashSet<Guid>', 'Stack<Guid>'],
    correctIndex: 2,
    explanation: '`HashSet<T>` uses hash buckets for O(1) average membership checks.',
  },
  {
    id: 'pq-3',
    tier: 2,
    prompt: 'When does `var q = items.Where(x => x > 5);` actually iterate over `items`?',
    options: [
      'Immediately on that line',
      'Only when enumerated (e.g., `foreach`, `.ToList()`, `.Any()`)',
      'On a background ThreadPool thread',
      'Only when compiled in Release mode',
    ],
    correctIndex: 1,
    explanation: 'LINQ `Where` uses deferred execution — it builds an iterator and runs when pulled.',
  },
  {
    id: 'pq-4',
    tier: 2,
    prompt: 'Injecting a `Scoped` `AppDbContext` directly into a `Singleton` service causes:',
    options: [
      'Automatic pooling per request',
      'A Captive Dependency bug (DbContext trapped forever across concurrent requests)',
      'Faster SQL queries',
      'A transient copy per call',
    ],
    correctIndex: 1,
    explanation: 'A Singleton must never directly inject a Scoped service; use `IServiceScopeFactory`.',
  },
  {
    id: 'pq-5',
    tier: 3,
    prompt: 'Why does `Span<byte>` fail to compile if held across an `await` boundary?',
    options: [
      'Span only supports `char`',
      'Span is a stack-only `ref struct` and cannot live inside a heap-allocated async state machine',
      'Async methods cannot read arrays',
      'Span requires `unsafe` blocks',
    ],
    correctIndex: 1,
    explanation: 'Use `Memory<byte>` across `await` boundaries, then access `.Span` inside sync code.',
  },
  {
    id: 'pq-6',
    tier: 3,
    prompt: 'What is the main benefit of `.AsNoTracking()` on an EF Core GET query?',
    options: [
      'Disables SQL WHERE clauses',
      'Skips Change Tracker entity snapshots, reducing RAM/GC and speeding up reads',
      'Enables lazy loading automatically',
      'Deletes rows after reading them',
    ],
    correctIndex: 1,
    explanation: 'Read-only queries don’t need Change Tracker snapshots, so `AsNoTracking()` cuts overhead.',
  },
  {
    id: 'pq-7',
    tier: 4,
    prompt: 'How does the Transactional Outbox pattern eliminate the DB + Kafka/RabbitMQ dual-write bug?',
    options: [
      'It publishes to Kafka first inside a `finally` block',
      'It saves the business entity AND an `OutboxMessage` row inside ONE atomic database transaction, then relays events asynchronously',
      'It disables SQL transactions on write endpoints',
      'It stores Kafka topics inside browser `localStorage`',
    ],
    correctIndex: 1,
    explanation: 'Writing state and the outbox event in one ACID DB transaction prevents ghost records if the pod crashes before publishing.',
  },
  {
    id: 'pq-8',
    tier: 4,
    prompt: 'Why should a Kubernetes Liveness probe (`/alive`) NOT check external Postgres or Redis connectivity?',
    options: [
      'Kubernetes ignores `/alive` failures',
      'A brief DB blip would cause Kubernetes to kill and restart all healthy API pods simultaneously (CrashLoop storm) — check external dependencies in Readiness (`/health`) instead',
      'Postgres does not support health checks',
      '`.NET Aspire` only supports Liveness on Windows',
    ],
    correctIndex: 1,
    explanation: 'Liveness checks only that the app process is responsive; Readiness gates traffic when external dependencies are unavailable.',
  },
];
