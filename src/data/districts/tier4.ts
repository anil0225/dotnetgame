import { DistrictDefinition } from '../../types/game';

export const TIER_4_DISTRICTS: DistrictDefinition[] = [
  {
    id: 'resilience-bastion',
    order: 13,
    tier: 4,
    name: 'Resilience & Rate-Limiting Bastion',
    subtitle: 'Polly v8, Circuit Breakers, Jitter & Rate Limiting',
    accentColor: '#EC4899',
    position: [-9.2, 6.2, -16.8],
    prerequisites: ['zero-alloc-express'],
    summary:
      'Protect distributed .NET systems from cascading outages with `Microsoft.Extensions.Resilience` (Polly v8), exponential backoff with jitter, circuit breakers, idempotency keys, and built-in ASP.NET Core Rate Limiting.',
    memoryPalaceAnchor:
      'Picture a glowing rose Bastion Keep wrapped in a smart Circuit Breaker shield: transient blips retry with staggered jitter, prolonged failures trip OPEN to let downstream recover, and a Token Bucket gate sheds abusive floods.',
    simulatorCode: `builder.Services.AddHttpClient<IPaymentApi, PaymentApi>()
  .AddStandardResilienceHandler(opt => {
    opt.Retry.UseJitter = true;              // Stops thundering herd!
    opt.Retry.MaxRetryAttempts = 3;
    opt.CircuitBreaker.FailureRatio = 0.5;   // Trips OPEN at 50% fail
    opt.AttemptTimeout.Timeout = TimeSpan.FromSeconds(2);
    opt.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(10);
  });
builder.Services.AddRateLimiter(o => o.AddTokenBucketLimiter("api", ...));`,
    simulatorSteps: [
      {
        id: 'res-1',
        title: 'Standard Resilience Pipeline Order',
        activeLines: [1, 2, 6, 7],
        narrative:
          '`AddStandardResilienceHandler()` wires 5 Polly v8 strategies in battle-tested order: **Total Timeout → Retry → Circuit Breaker → Attempt Timeout** so every retry gets its own tight deadline!',
        memoryInspector: [
          { label: 'Total Timeout', value: '10s outer cap', tone: 'purple' },
          { label: 'Attempt Timeout', value: '2s per try', tone: 'cyan' },
        ],
        visualCue: 'res-pipeline',
      },
      {
        id: 'res-2',
        title: 'Exponential Backoff + Jitter',
        activeLines: [3, 4],
        narrative:
          'Without **jitter**, 10,000 clients retry at the exact same millisecond (2s, 4s, 8s) creating a **thundering herd** that kills the recovering server! Random jitter spreads retries smoothly across time.',
        memoryInspector: [
          { label: 'Retry Schedule', value: '1.8s → 4.3s → 7.9s (Jittered)', tone: 'amber' },
          { label: 'Thundering Herd', value: 'Neutralized ✓', tone: 'emerald' },
        ],
        visualCue: 'res-jitter',
      },
      {
        id: 'res-3',
        title: 'Circuit Breaker: Closed → Open → Half-Open',
        activeLines: [5],
        narrative:
          'When downstream fails >= 50% of calls, the Circuit Breaker trips **OPEN** and fails fast locally without hammering the dying service. After the break duration, **Half-Open** probes 1 test call to verify recovery!',
        memoryInspector: [
          { label: 'Breaker State', value: 'OPEN → Fail Fast (0ms)', tone: 'rose' },
          { label: 'Next Phase', value: 'Half-Open recovery probe', tone: 'amber' },
        ],
        visualCue: 'res-breaker-open',
      },
      {
        id: 'res-4',
        title: 'ASP.NET Core Token Bucket Rate Limiter',
        activeLines: [9],
        narrative:
          'Built-in `AddRateLimiter` protects *your* API from traffic spikes. A **Token Bucket** allows short healthy bursts while throttling sustained floods cleanly with HTTP `429 Too Many Requests`.',
        memoryInspector: [
          { label: 'Inbound Guard', value: 'Token Bucket Limiter', tone: 'cyan' },
          { label: 'Over-Limit Reply', value: '429 Too Many Requests', tone: 'emerald' },
        ],
        visualCue: 'res-ratelimit',
      },
    ],
    missions: [
      {
        id: 'res-m1',
        kind: 'predict',
        title: 'Why Jitter Matters During Outages',
        prompt:
          '5,000 microservice instances all call an Inventory API that briefly restarts for 3 seconds. Every client retries with fixed exponential backoff (`2s, 4s, 8s`) and `UseJitter = false`. What happens?',
        code: `opt.Retry.Delay = TimeSpan.FromSeconds(2);
opt.Retry.BackoffType = DelayBackoffType.Exponential;
opt.Retry.UseJitter = false; // Synchronized retries!`,
        options: [
          'Traffic spreads evenly across 10 minutes automatically',
          'A synchronized retry storm (thundering herd) slams the Inventory API in giant waves at 2s and 4s, knocking it back offline',
          'Polly cancels all retries unless jitter is true',
          'HTTP/2 merges all 5,000 clients into 1 request',
        ],
        correctIndex: 1,
        explanation:
          'Without randomized jitter, thousands of clients retry in lockstep waves, hammering a recovering dependency right back into failure. Always enable `UseJitter = true`!',
        xp: 160,
      },
      {
        id: 'res-m2',
        kind: 'wire-order',
        title: 'Order the Circuit Breaker Lifecycle',
        prompt:
          'Arrange the 4 states of a Circuit Breaker from normal traffic through outage protection and back to healthy recovery.',
        items: [
          { id: 'closed', label: '1. Closed (Healthy)', detail: 'Traffic flows normally; failure ratio monitored' },
          { id: 'open', label: '2. Open (Tripped)', detail: 'Fails fast locally; protects struggling downstream' },
          { id: 'half', label: '3. Half-Open (Probe)', detail: 'Allows limited trial request after break duration' },
          { id: 'recovered', label: '4. Closed (Recovered)', detail: 'Probe succeeded -> normal traffic restored' },
        ],
        correctOrder: ['closed', 'open', 'half', 'recovered'],
        explanation:
          'Circuit Breakers transition Closed → Open (fast-fail on high error ratio) → Half-Open (trial probe) → Closed once healthy.',
        xp: 160,
      },
      {
        id: 'res-m3',
        kind: 'bug-fix',
        title: 'Prevent Double-Charging on Payment Retries',
        prompt:
          'Click the line that risks charging a customer’s credit card TWICE when a network timeout occurs after the payment provider already processed the POST.',
        codeLines: [
          'async Task<Receipt> ChargeAsync(HttpClient http, Order order, CancellationToken ct) {',
          '  using var req = new HttpRequestMessage(HttpMethod.Post, "/v1/charges");',
          '  req.Content = JsonContent.Create(new { order.Amount });',
          '  var res = await http.SendAsync(req, ct); // Retried by Polly on timeout!',
          '  return (await res.Content.ReadFromJsonAsync<Receipt>(ct))!;',
          '}',
        ],
        bugLineIndex: 1,
        fixes: [
          {
            code: '  using var req = new HttpRequestMessage(HttpMethod.Post, "/v1/charges"); req.Headers.Add("Idempotency-Key", order.Id.ToString());',
            label: 'Attach a deterministic `Idempotency-Key` header so retries never duplicate the charge',
            isCorrect: true,
          },
          {
            code: '  using var req = new HttpRequestMessage(HttpMethod.Get, "/v1/charges");',
            label: 'Switch payment mutation to HTTP GET',
            isCorrect: false,
          },
          {
            code: '  using var req = new HttpRequestMessage(HttpMethod.Post, "/v1/charges"); req.Headers.Add("Idempotency-Key", Guid.NewGuid().ToString());',
            label: 'Generate a brand-new `Guid.NewGuid()` on every retry attempt',
            isCorrect: false,
          },
        ],
        explanation:
          'Non-idempotent POST calls must carry a stable, order-scoped `Idempotency-Key` (never a fresh `Guid` per retry!) so the payment server deduplicates retries safely.',
        xp: 170,
      },
    ],
    recallCards: [
      {
        id: 'res-r1',
        districtId: 'resilience-bastion',
        question: 'Why does `AddStandardResilienceHandler()` place Attempt Timeout *inside* Retry and Total Timeout *outside* Retry?',
        answer:
          'Attempt Timeout bounds a single hung call so Retry can trigger cleanly; Total Timeout caps the entire combined wait (including all retries and backoff delays) so callers never hang indefinitely.',
        memoryHook: 'Resilience Bastion: An inner stopwatch per attempt, and an outer master clock over the whole siege.',
      },
      {
        id: 'res-r2',
        districtId: 'resilience-bastion',
        question: 'When is it unsafe to blindly retry an HTTP `POST` request?',
        answer:
          'When the server operation is not idempotent (like charging a card or creating an order without an `Idempotency-Key`) — a timeout after server commit causes duplicate charges!',
        memoryHook: 'Never pull the payment trigger twice without stamping the same Idempotency Key on the shell.',
      },
    ],
    codex: [
      {
        heading: 'Modern .NET Resilience (Polly v8)',
        bullets: [
          'Use `Microsoft.Extensions.Http.Resilience` (`AddStandardResilienceHandler()`) over legacy Polly v7 policies — zero-allocation pipeline built for .NET 8/9.',
          'Always enable **Jitter** (`UseJitter = true`) to defeat synchronized retry storms.',
          'Never retry `400 Bad Request`, `401`, `403`, or non-idempotent POSTs without an `Idempotency-Key`.',
        ],
        snippet: `builder.Services.AddHttpClient("billing").AddStandardResilienceHandler();`,
      },
      {
        heading: 'ASP.NET Core Rate Limiting',
        bullets: [
          '4 built-in limiters: `FixedWindow`, `SlidingWindow`, `TokenBucket` (allows bursts), and `Concurrency` (caps simultaneous in-flight requests).',
          'Return `StatusCodes.Status429TooManyRequests` + `Retry-After` header.',
        ],
      },
    ],
  },

  {
    id: 'grpc-streaming-hub',
    order: 14,
    tier: 4,
    name: 'gRPC & Real-Time Streaming Hub',
    subtitle: 'Protobuf, HTTP/2 Streams, Deadlines & SignalR',
    accentColor: '#06B6D4',
    position: [-3.1, 6.6, -18.4],
    prerequisites: ['resilience-bastion'],
    summary:
      'Build ultra-fast service-to-service contracts with gRPC, binary Protobuf, HTTP/2 multiplexing, deadlines, and bi-directional streaming — plus push live browser updates via SignalR.',
    memoryPalaceAnchor:
      'Picture twin glowing fiber-optic pylons shooting compact binary Protobuf pulses both ways across a single HTTP/2 beam, while an overhead cyan SignalR ring broadcasts live events to browsers.',
    simulatorCode: `// orders.proto -> compiled to C# client/server at build time!
// service Inventory { rpc StreamStock (StockReq) returns (stream StockTick); }

var deadline = DateTime.UtcNow.AddSeconds(2);
using var call = _grpcClient.StreamStock(req, deadline: deadline, cancellationToken: ct);

await foreach (var tick in call.ResponseStream.ReadAllAsync(ct)) {
  await _hubContext.Clients.Group(tick.Sku).SendAsync("StockUpdated", tick, ct);
}`,
    simulatorSteps: [
      {
        id: 'grpc-1',
        title: 'Compact Binary Protobuf vs. Text JSON',
        activeLines: [1, 2],
        narrative:
          'A `.proto` schema generates strongly-typed C# classes at build time. Instead of repeating text JSON field names (`"customerId"`), Protobuf sends tiny binary field tags (`0x08`) — often **3x–7x smaller** and much faster to parse!',
        memoryInspector: [
          { label: 'Payload Size', value: 'Protobuf 28 B vs JSON 142 B', tone: 'emerald' },
          { label: 'Contract', value: 'Strongly-typed .proto build gen', tone: 'cyan' },
        ],
        visualCue: 'grpc-protobuf',
      },
      {
        id: 'grpc-2',
        title: 'HTTP/2 Multiplexed Streaming',
        activeLines: [5, 7],
        narrative:
          'Over a single long-lived TCP/TLS connection, HTTP/2 multiplexes hundreds of concurrent calls and supports **Unary, Server Streaming, Client Streaming, and Bi-Directional Streaming** with `ReadAllAsync(ct)`!',
        memoryInspector: [
          { label: 'Transport', value: 'HTTP/2 single multiplexed conn', tone: 'cyan' },
          { label: 'Stream Mode', value: 'Server / Bi-Di Async Stream', tone: 'purple' },
        ],
        visualCue: 'grpc-stream',
      },
      {
        id: 'grpc-3',
        title: 'Propagate Deadlines Across Hops',
        activeLines: [4, 5],
        narrative:
          'Always set a gRPC **Deadline** (`deadline: DateTime.UtcNow.AddSeconds(2)`). Unlike client-only timeouts, gRPC transmits the remaining time budget across every downstream hop so work stops immediately on expiry!',
        memoryInspector: [
          { label: 'Deadline Budget', value: '2000ms -> propagated on wire', tone: 'amber' },
          { label: 'On Expiry', value: 'StatusCode.DeadlineExceeded', tone: 'rose' },
        ],
        visualCue: 'grpc-deadline',
      },
      {
        id: 'grpc-4',
        title: 'SignalR Real-Time Push to Browsers',
        activeLines: [8],
        narrative:
          'Use **gRPC** for internal service-to-service speed, and **ASP.NET Core SignalR** (WebSockets + fallback) to broadcast live updates to web/mobile clients — scaled across pods with a Redis Backplane or Azure SignalR!',
        memoryInspector: [
          { label: 'Internal Mesh', value: 'gRPC (HTTP/2 + Protobuf)', tone: 'cyan' },
          { label: 'Browser Push', value: 'SignalR WebSockets + Redis', tone: 'emerald' },
        ],
        visualCue: 'grpc-signalr',
      },
    ],
    missions: [
      {
        id: 'grpc-m1',
        kind: 'predict',
        title: 'Choose the Right Real-Time Protocol',
        prompt:
          'You need: (A) ultra-low-latency binary calls between two internal .NET microservices, AND (B) live price updates pushed to 20,000 browser tabs behind standard HTTP proxies. Best pairing?',
        code: `// Internal: OrderSvc <-> InventorySvc (.NET 9)
// Edge:     Gateway  --> 20,000 Web Browsers`,
        options: [
          'REST polling every 100ms for both',
          'gRPC (HTTP/2 + Protobuf) for internal service-to-service, and ASP.NET Core SignalR (WebSockets + Redis backplane) for browser push',
          'SignalR for internal batch jobs and raw TCP sockets in browser JS',
          'SOAP XML over HTTP/1.1 for both',
        ],
        correctIndex: 1,
        explanation:
          'gRPC excels at typed, high-throughput internal RPCs and streaming; SignalR handles browser WebSockets, reconnects, groups, and multi-server scaling seamlessly.',
        xp: 160,
      },
      {
        id: 'grpc-m2',
        kind: 'fill-blank',
        title: 'Stream gRPC Responses With a Deadline',
        prompt:
          'Complete the typed gRPC streaming consumer with a 3-second deadline and cooperative async enumeration.',
        codeTemplate: `using var call = _client.WatchOrders(
  req, {{0}}: DateTime.UtcNow.AddSeconds(3), cancellationToken: ct);

await foreach (var update in call.ResponseStream.{{1}}(ct)) {
  Process(update);
}`,
        blanks: [
          { answer: 'deadline', hint: 'gRPC wire-propagated time budget parameter' },
          { answer: 'ReadAllAsync', hint: 'Extension returning IAsyncEnumerable<T>' },
        ],
        tokenBank: ['deadline', 'timeout', 'ReadAllAsync', 'ToList', 'ReadNext', 'WaitAll'],
        explanation:
          '`deadline` propagates the remaining time budget to the gRPC server, and `ResponseStream.ReadAllAsync(ct)` cleanly consumes the HTTP/2 stream with `await foreach`.',
        xp: 160,
      },
      {
        id: 'grpc-m3',
        kind: 'bug-fix',
        title: 'Fix SignalR Multi-Pod Broadcast Bug',
        prompt:
          'Click the configuration line that causes live SignalR notifications to only reach users connected to the SAME Kubernetes pod when scaled to 4 replicas.',
        codeLines: [
          '// Deployed across 4 Kubernetes replicas behind a load balancer:',
          'builder.Services.AddSignalR();',
          'app.MapHub<LiveOrdersHub>("/hubs/orders");',
        ],
        bugLineIndex: 1,
        fixes: [
          {
            code: 'builder.Services.AddSignalR().AddStackExchangeRedis(redisConn);',
            label: 'Attach a Redis Backplane (or Azure SignalR Service) so all 4 pods share broadcasts',
            isCorrect: true,
          },
          {
            code: 'builder.Services.AddSignalR(o => o.EnableDetailedErrors = true);',
            label: 'Enable `EnableDetailedErrors = true`',
            isCorrect: false,
          },
          {
            code: 'builder.Services.AddSingleton<LiveOrdersHub>();',
            label: 'Register the Hub as a Singleton',
            isCorrect: false,
          },
        ],
        explanation:
          'Without a backplane (like Redis pub/sub or Azure SignalR), Pod A only knows about WebSockets attached to Pod A! A backplane fans messages out to every replica.',
        xp: 170,
      },
    ],
    recallCards: [
      {
        id: 'grpc-r1',
        districtId: 'grpc-streaming-hub',
        question: 'Why must you NEVER reuse or renumber existing Protobuf field numbers (`= 1`, `= 2`) in a `.proto` file?',
        answer:
          'Protobuf identifies fields on the wire strictly by their integer tag number, NOT by name! Reusing a retired number corrupts deserialization for older clients/servers — mark removed numbers `reserved`.',
        memoryHook: 'gRPC Hub: Field numbers are permanent binary wire addresses; retire them with `reserved`, never reassign.',
      },
      {
        id: 'grpc-r2',
        districtId: 'grpc-streaming-hub',
        question: 'How should you register and reuse `GrpcChannel` / gRPC clients in ASP.NET Core?',
        answer:
          'Register them via `services.AddGrpcClient<MyClient>(...)` (`Grpc.Net.ClientFactory`) so channels are pooled and reused across calls — never create a fresh `GrpcChannel` per request!',
        memoryHook: 'One pooled HTTP/2 highway multiplexes thousands of gRPC cars without reopening TCP gates.',
      },
    ],
    codex: [
      {
        heading: 'gRPC vs. REST vs. SignalR',
        bullets: [
          '**gRPC:** Internal microservices, polyglot typed contracts (`.proto`), HTTP/2 bi-di streaming, low CPU/bandwidth.',
          '**REST / Minimal APIs:** Public external APIs, browser-friendly caching, OpenAPI/Swagger.',
          '**SignalR:** Real-time browser/mobile server push (dashboards, chat, live notifications); add Redis Backplane when scaling > 1 pod.',
        ],
      },
    ],
  },

  {
    id: 'microservices-mesh',
    order: 15,
    tier: 4,
    name: 'Microservices & Event Mesh',
    subtitle: 'Transactional Outbox, Sagas & .NET 9 HybridCache',
    accentColor: '#D946EF',
    position: [3.1, 6.6, -18.4],
    prerequisites: ['grpc-streaming-hub'],
    summary:
      'Solve the hardest distributed systems bugs in .NET: eliminate DB + Broker dual-write failures with the Transactional Outbox, coordinate Sagas safely, and stop cache stampedes with .NET 9 `HybridCache`.',
    memoryPalaceAnchor:
      'Picture three glowing service nodes linked by an armored Outbox Treasure Chest: Order + Outbox Event commit atomically in ONE SQL transaction before a background relay publishes safely, shielded by HybridCache.',
    simulatorCode: `// Atomic Transactional Outbox (ZERO dual-write loss!):
await using var tx = await db.Database.BeginTransactionAsync(ct);
db.Orders.Add(order);
db.OutboxMessages.Add(OutboxMessage.From(new OrderPlaced(order.Id)));
await db.SaveChangesAsync(ct);   // Both commit together or neither!
await tx.CommitAsync(ct);

// .NET 9 HybridCache: L1 RAM + L2 Redis + Stampede Protection!
var item = await hybridCache.GetOrCreateAsync(
  $"sku:{id}", async token => await LoadFromSqlAsync(id, token), cancellationToken: ct);`,
    simulatorSteps: [
      {
        id: 'ms-1',
        title: 'The Dual-Write Bug (DB + Broker Crash)',
        activeLines: [2, 3],
        narrative:
          'If you commit `db.SaveChangesAsync()` and *then* call `kafka.PublishAsync()`, a crash or network blip in between creates a **ghost order** that was paid for but NEVER shipped! Two separate systems cannot share one atomic commit.',
        memoryInspector: [
          { label: 'Naive Dual-Write', value: 'SQL Saved ✓ · Broker Lost ✗', tone: 'rose' },
          { label: 'Result', value: 'Silent data inconsistency!', tone: 'rose' },
        ],
        visualCue: 'ms-dualwrite',
      },
      {
        id: 'ms-2',
        title: 'Transactional Outbox Pattern',
        activeLines: [2, 3, 4, 5, 6],
        narrative:
          'Save the `Order` AND an `OutboxMessage` row inside the **exact same SQL transaction**! A background relay (or Debezium CDC) then publishes unprocessed Outbox rows to Kafka/RabbitMQ with at-least-once delivery.',
        memoryInspector: [
          { label: 'SQL Transaction', value: 'Order + OutboxMessage ATOMIC', tone: 'emerald' },
          { label: 'Delivery Guarantee', value: 'At-least-once relay ✓', tone: 'cyan' },
        ],
        visualCue: 'ms-outbox',
      },
      {
        id: 'ms-3',
        title: 'Idempotent Consumers & Compensating Sagas',
        activeLines: [4],
        narrative:
          'Because Outbox delivers *at-least-once*, consumers MUST be **idempotent** (store processed `MessageId` in an Inbox table). Across services, use **Sagas** (e.g., `RefundPayment` compensating event) instead of fragile distributed 2PC locks!',
        memoryInspector: [
          { label: 'Duplicate Msg', value: 'Skipped via Inbox MessageId', tone: 'emerald' },
          { label: 'Rollback', value: 'Compensating Saga event', tone: 'amber' },
        ],
        visualCue: 'ms-saga',
      },
      {
        id: 'ms-4',
        title: '.NET 9 HybridCache + Stampede Shield',
        activeLines: [9, 10],
        narrative:
          'When a hot Redis key expires under 500 concurrent requests, classic `IDistributedCache` lets all 500 slam SQL at once (**Cache Stampede**)! `.NET 9 HybridCache` combines L1 RAM + L2 Redis and coalesces concurrent misses into **1 single DB query**!',
        memoryInspector: [
          { label: '500 Concurrent Misses', value: 'Coalesced -> 1 SQL Query!', tone: 'emerald' },
          { label: 'Layers', value: 'L1 In-Memory + L2 Redis', tone: 'purple' },
        ],
        visualCue: 'ms-hybridcache',
      },
    ],
    missions: [
      {
        id: 'ms-m1',
        kind: 'predict',
        title: 'Spot the Classic Microservices Dual-Write Failure',
        prompt:
          'OrderService saves an Order to Postgres, then calls `await _bus.PublishAsync(new OrderPlaced(order.Id))`. The container crashes right after Postgres commits. What solves this reliably?',
        code: `await db.SaveChangesAsync(ct);
// <--- Pod OOM-killed right here! Event never published!
await _bus.PublishAsync(new OrderPlaced(order.Id), ct);`,
        options: [
          'Put `PublishAsync` inside a `finally` block',
          'Transactional Outbox: persist the `Order` and `OutboxMessage` in the SAME database transaction, and publish asynchronously from the Outbox table',
          'Publish to RabbitMQ first, then pray Postgres succeeds',
          'Disable database transactions completely',
        ],
        correctIndex: 1,
        explanation:
          'The Transactional Outbox guarantees atomicity between business state and the event record using a single local DB transaction, followed by reliable background relay.',
        xp: 160,
      },
      {
        id: 'ms-m2',
        kind: 'fill-blank',
        title: 'Prevent Cache Stampede With .NET 9 HybridCache',
        prompt:
          'Complete this stampede-proof L1+L2 lookup using `.NET 9 HybridCache` and tag-based invalidation.',
        codeTemplate: `var product = await _cache.{{0}}(
  $"prod:{id}",
  async token => await _repo.GetAsync(id, token),
  tags: ["catalog"],
  cancellationToken: ct);

// Later when catalog updates:
await _cache.{{1}}("catalog", ct);`,
        blanks: [
          { answer: 'GetOrCreateAsync', hint: 'Stampede-safe single-flight fetch & cache method' },
          { answer: 'RemoveByTagAsync', hint: 'Invalidates all cached entries sharing a tag' },
        ],
        tokenBank: [
          'GetOrCreateAsync',
          'GetStringAsync',
          'RemoveByTagAsync',
          'ClearAll',
          'SetBytesAsync',
          'EvictNow',
        ],
        explanation:
          '`HybridCache.GetOrCreateAsync` coalesces concurrent cache misses into one backend call (preventing stampedes), and `RemoveByTagAsync` cleanly invalidates grouped keys!',
        xp: 160,
      },
      {
        id: 'ms-m3',
        kind: 'wire-order',
        title: 'Trace a Safe Event-Driven Order Flow',
        prompt: 'Order the 4 steps of an Outbox + Idempotent Consumer Saga from checkout to fulfillment.',
        items: [
          { id: 'tx', label: '1. Atomic SQL Commit', detail: 'Insert Order + OutboxMessage in 1 DB transaction' },
          { id: 'relay', label: '2. Outbox Relay Publishes', detail: 'Worker publishes event to Kafka/RabbitMQ & marks sent' },
          { id: 'inbox', label: '3. Idempotent Consumer Check', detail: 'InventorySvc checks Inbox table for duplicate MessageId' },
          { id: 'comp', label: '4. Reserve Stock (or Compensate)', detail: 'Reserves stock, or emits StockFailed Saga rollback' },
        ],
        correctOrder: ['tx', 'relay', 'inbox', 'comp'],
        explanation:
          'Atomic Outbox write → reliable relay → idempotent Inbox deduplication → Saga forward/compensating step gives rock-solid eventual consistency!',
        xp: 170,
      },
    ],
    recallCards: [
      {
        id: 'ms-r1',
        districtId: 'microservices-mesh',
        question: 'Why must every microservice consuming from a Transactional Outbox be idempotent?',
        answer:
          'If the Outbox relay publishes a message to Kafka/RabbitMQ and crashes before marking the Outbox row as processed, it will publish the same event again (at-least-once delivery). Tracking `MessageId` in an Inbox table prevents duplicate side effects.',
        memoryHook: 'Microservices Mesh: Outbox guarantees "at least once"; Inbox deduplicates it to "effectively once"!',
      },
      {
        id: 'ms-r2',
        districtId: 'microservices-mesh',
        question: 'What problem does `.NET 9 HybridCache` solve compared to plain `IDistributedCache` (Redis)?',
        answer:
          'It combines ultra-fast L1 in-memory + L2 Redis caching, adds built-in **stampede protection** (only 1 concurrent caller hits the DB on a miss), and avoids redundant `byte[]` serialization allocations.',
        memoryHook: 'HybridCache stands guard at the gate so 500 simultaneous misses collapse into 1 calm SQL trip.',
      },
    ],
    codex: [
      {
        heading: 'Distributed Consistency Patterns',
        bullets: [
          '**Transactional Outbox:** Eliminates DB + Broker dual-write bugs using a single ACID transaction.',
          '**Idempotent Inbox:** Deduplicates redelivered events using a unique `MessageId` constraint.',
          '**Sagas:** Replace slow distributed 2PC locks with local transactions + explicit compensating actions on failure.',
          '**YARP (Yet Another Reverse Proxy):** High-performance .NET-native API Gateway for routing, rate limiting, and strangler-fig migrations.',
        ],
      },
    ],
  },

  {
    id: 'observability-aspire',
    order: 16,
    tier: 4,
    name: 'Observability & Aspire Observatory',
    subtitle: 'OpenTelemetry, .NET Aspire, Testcontainers & Benchmarks',
    accentColor: '#FACC15',
    position: [9.2, 6.2, -16.8],
    prerequisites: ['microservices-mesh'],
    summary:
      'See inside distributed .NET production with OpenTelemetry (traces, metrics, zero-alloc `[LoggerMessage]`), orchestrate cloud-native apps with `.NET Aspire`, and test against real databases using `Testcontainers` + `BenchmarkDotNet`.',
    memoryPalaceAnchor:
      'Stand beneath the golden Aspire Observatory dome: a single W3C `traceparent` beam connects Gateway → OrderSvc → gRPC → Postgres into one luminous timeline waterfall while Testcontainers spins up real engines below.',
    simulatorCode: `// .NET Aspire ServiceDefaults wires OTel + Health Checks + Resilience!
builder.AddServiceDefaults();

// Zero-allocation structured logging via Roslyn Source Generator:
[LoggerMessage(Level = LogLevel.Information,
  Message = "Order {OrderId} total {Total} processed in {Ms}ms")]
static partial void LogOrderDone(ILogger log, int orderId, decimal total, long ms);

// Custom OpenTelemetry Span:
using var activity = Telemetry.Source.StartActivity("ChargeCard");
activity?.SetTag("order.id", order.Id);`,
    simulatorSteps: [
      {
        id: 'obs-1',
        title: 'Distributed Tracing (W3C traceparent)',
        activeLines: [10, 11],
        narrative:
          'OpenTelemetry automatically injects a `traceparent` header into outbound HTTP, gRPC, and queue messages. One **Trace ID** links every child **Span** (`Activity`) across 10 microservices so you spot the exact 480ms SQL bottleneck in seconds!',
        memoryInspector: [
          { label: 'Trace ID', value: '4bf92f35... (End-to-End)', tone: 'amber' },
          { label: 'Custom Span', value: 'ActivitySource.StartActivity', tone: 'cyan' },
        ],
        visualCue: 'obs-trace',
      },
      {
        id: 'obs-2',
        title: 'Zero-Alloc Structured `[LoggerMessage]`',
        activeLines: [5, 6, 7],
        narrative:
          'Never use string interpolation `$"Order {id}"` in logs (destroys structured querying AND allocates even when Debug logging is off!). `[LoggerMessage]` generates zero-allocation structured code at compile time!',
        memoryInspector: [
          { label: 'Log Template', value: 'Structured fields {OrderId}', tone: 'emerald' },
          { label: 'Alloc When Disabled', value: '0 bytes (Source-Generated)', tone: 'emerald' },
        ],
        visualCue: 'obs-logging',
      },
      {
        id: 'obs-3',
        title: '.NET Aspire & Health Probes (`/alive` vs `/health`)',
        activeLines: [2],
        narrative:
          '`.NET Aspire` lets you wire Postgres, Redis, Kafka, and microservices in C# (`AppHost`) with a live OTel Dashboard locally. `AddServiceDefaults()` splits Kubernetes **Liveness** (`/alive` — process awake) from **Readiness** (`/health` — dependencies reachable)!',
        memoryInspector: [
          { label: '/alive (Liveness)', value: 'Self-only (no DB check!)', tone: 'cyan' },
          { label: '/health (Readiness)', value: 'Checks Postgres + Redis', tone: 'emerald' },
        ],
        visualCue: 'obs-aspire',
      },
      {
        id: 'obs-4',
        title: 'Real Integration Tests: Testcontainers + BenchmarkDotNet',
        activeLines: [2, 10],
        narrative:
          'EF Core’s `InMemoryDatabase` skips SQL constraints, transactions, and raw SQL! Pair `WebApplicationFactory<Program>` with **Testcontainers** (real ephemeral Postgres/Redis containers) and measure hot paths with `BenchmarkDotNet` `[MemoryDiagnoser]`.',
        memoryInspector: [
          { label: 'Integration Tests', value: 'Testcontainers (Real SQL)', tone: 'purple' },
          { label: 'Perf Proof', value: 'BenchmarkDotNet [MemoryDiagnoser]', tone: 'amber' },
        ],
        visualCue: 'obs-testing',
      },
    ],
    missions: [
      {
        id: 'obs-m1',
        kind: 'bug-fix',
        title: 'Fix High-Allocation Unstructured Logging',
        prompt:
          'Click the logging line that allocates interpolated strings on every call and prevents log aggregators from indexing `orderId` as a structured property.',
        codeLines: [
          'public void RecordCheckout(ILogger logger, int orderId, decimal total) {',
          '  logger.LogInformation($"Checkout completed for {orderId}: {total}");',
          '  _metrics.IncrementCheckouts();',
          '}',
        ],
        bugLineIndex: 1,
        fixes: [
          {
            code: '  LogCheckoutCompleted(logger, orderId, total); // [LoggerMessage] source-gen',
            label: 'Use structured message templates / `[LoggerMessage]` source-generated logging',
            isCorrect: true,
          },
          {
            code: '  Console.WriteLine($"Checkout {orderId}: {total}");',
            label: 'Replace `ILogger` with `Console.WriteLine`',
            isCorrect: false,
          },
          {
            code: '  logger.LogInformation("Checkout " + orderId + ": " + total);',
            label: 'Use string concatenation with `+` instead of `$""`',
            isCorrect: false,
          },
        ],
        explanation:
          'String interpolation (`$"..."`) turns every log message into a unique unstructured string and allocates even if the log level is disabled. Structured templates + `[LoggerMessage]` preserve queryable fields at near-zero allocation!',
        xp: 160,
      },
      {
        id: 'obs-m2',
        kind: 'predict',
        title: 'Kubernetes Liveness (`/alive`) vs. Readiness (`/health`) Trap',
        prompt:
          'Your microservice checks Postgres inside its Kubernetes **Liveness** probe (`/alive`). Postgres has a 15-second failover. What happens to all 20 of your API pods?',
        code: `// BAD: Checking external Postgres inside Liveness probe!
app.MapHealthChecks("/alive"); // includes Postgres check!`,
        options: [
          'Pods stay calmly alive and stop receiving traffic until Postgres returns',
          'Kubernetes thinks every API pod itself is dead and enters a cascading CrashLoopBackOff restart storm across all 20 pods!',
          'Aspire automatically migrates Postgres to SQLite',
          'Nothing happens — Kubernetes ignores `/alive`',
        ],
        correctIndex: 1,
        explanation:
          'Liveness (`/alive`) must ONLY check that the app process isn’t deadlocked (tag `"live"`). Put external dependencies (Postgres/Redis) in **Readiness** (`/health`) so K8s pauses traffic without killing healthy pods!',
        xp: 170,
      },
      {
        id: 'obs-m3',
        kind: 'fill-blank',
        title: 'OpenTelemetry Span + Benchmark Allocation Proof',
        prompt:
          'Start a custom OpenTelemetry distributed trace span and enable allocation tracking in BenchmarkDotNet.',
        codeTemplate: `using var span = MyTelemetry.ActivitySource.{{0}}("ReserveStock");
span?.SetTag("sku", sku);

[{{1}}]
public class ParserBenchmarks { ... }`,
        blanks: [
          { answer: 'StartActivity', hint: 'Creates a distributed trace span (returns null if unsampled)' },
          { answer: 'MemoryDiagnoser', hint: 'BenchmarkDotNet attribute reporting Gen 0/1/2 & Bytes Allocated' },
        ],
        tokenBank: [
          'StartActivity',
          'BeginTrace',
          'MemoryDiagnoser',
          'GCTrack',
          'StartSpan',
          'Stopwatch',
        ],
        explanation:
          '`ActivitySource.StartActivity(...)` creates zero-overhead OTel spans natively in .NET, and `[MemoryDiagnoser]` reveals exact bytes allocated per operation in BenchmarkDotNet!',
        xp: 170,
      },
    ],
    recallCards: [
      {
        id: 'obs-r1',
        districtId: 'observability-aspire',
        question: 'Why should Liveness (`/alive`) probes NOT check external databases like Postgres or Redis?',
        answer:
          'If a shared DB briefly blips, failing Liveness makes Kubernetes kill and restart every healthy API pod simultaneously (cascading outage). Check external deps in **Readiness** (`/health`) instead!',
        memoryHook: 'Aspire Observatory: `/alive` asks "Is my heart beating?"; `/health` asks "Are my bridges open?"',
      },
      {
        id: 'obs-r2',
        districtId: 'observability-aspire',
        question: 'Why is `Testcontainers` strongly preferred over EF Core `UseInMemoryDatabase()` for integration tests?',
        answer:
          'EF Core InMemory doesn’t execute real SQL, ignores foreign keys/unique indexes/transactions, and hides provider-specific LINQ translation bugs. Testcontainers runs a real disposable Postgres/SQL container cleanly.',
        memoryHook: 'Test on a real miniature Postgres engine in a container, not a cardboard InMemory mock!',
      },
    ],
    codex: [
      {
        heading: 'The 3 Pillars of .NET OpenTelemetry',
        bullets: [
          '**Traces:** `System.Diagnostics.ActivitySource` (`StartActivity`) propagates W3C `traceparent` automatically across HTTP & gRPC.',
          '**Metrics:** `System.Diagnostics.Metrics.Meter` (`Counter`, `Histogram`, `ObservableGauge`) exports to Prometheus/OTLP.',
          '**Logs:** Source-generated `[LoggerMessage]` structured logs correlated automatically with `TraceId` & `SpanId`.',
        ],
      },
      {
        heading: '.NET Aspire & Production Verification',
        bullets: [
          '`.NET Aspire` AppHost wires services, connection strings, service discovery, and a local OTel dashboard in pure C#.',
          'Always measure performance optimizations with **BenchmarkDotNet** (`[MemoryDiagnoser]`) in `Release` mode — never guess with `Stopwatch` in `Debug`!',
        ],
      },
    ],
  },
];
