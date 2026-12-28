import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  Lock,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import { DistrictId } from '../types/game';

interface RuntimeVisualLabProps {
  districtId: DistrictId;
  visualCue: string;
  stepIndex: number;
}

/**
 * Clean, distraction-free LEETGAME-style 2D Interactive Runtime Visualizer.
 * Renders an exact, memory-accurate diagram synced to the active C# line and step
 * for every one of the 12 .NET districts.
 */
export const RuntimeVisualLab: React.FC<RuntimeVisualLabProps> = ({
  districtId,
  visualCue,
  stepIndex,
}) => {
  return (
    <div className="rounded-2xl bg-[#070B18] border border-purple-500/30 p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5" /> Live .NET Runtime Diagram
        </span>
        <span className="text-[10px] font-mono text-slate-400">
          State: <strong className="text-amber-300">{visualCue}</strong>
        </span>
      </div>

      {renderDiagram(districtId, visualCue, stepIndex)}
    </div>
  );
};

function renderDiagram(id: DistrictId, cue: string, step: number) {
  switch (id) {
    case 'type-foundry':
      return <TypeFoundryDiagram cue={cue} />;
    case 'oop-citadel':
      return <OopCitadelDiagram cue={cue} />;
    case 'generics-arena':
      return <GenericsDiagram cue={cue} />;
    case 'linq-factory':
      return <LinqDiagram cue={cue} />;
    case 'async-harbor':
      return <AsyncDiagram cue={cue} />;
    case 'di-hub':
      return <DiDiagram cue={cue} />;
    case 'design-patterns':
      return <DesignPatternsDiagram cue={cue} />;
    case 'clr-gc-island':
      return <ClrGcDiagram cue={cue} />;
    case 'concurrency-foundry':
      return <ConcurrencyDiagram cue={cue} />;
    case 'aspnet-gateway':
      return <AspNetDiagram cue={cue} />;
    case 'efcore-vault':
      return <EfCoreDiagram cue={cue} />;
    case 'zero-alloc-express':
      return <ZeroAllocDiagram cue={cue} step={step} />;
    case 'resilience-bastion':
      return <ResilienceDiagram cue={cue} />;
    case 'grpc-streaming-hub':
      return <GrpcStreamingDiagram cue={cue} />;
    case 'microservices-mesh':
      return <MicroservicesMeshDiagram cue={cue} />;
    case 'observability-aspire':
      return <ObservabilityAspireDiagram cue={cue} />;
  }
}

/* 1. TYPE FOUNDRY — Stack Frames vs Managed Heap + Pointers & Boxing */
const TypeFoundryDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const hasCopy = cue !== 'stack-value';
  const hasHeap = cue === 'heap-shared' || cue === 'boxing' || cue === 'record-clone';
  const isBoxing = cue === 'boxing';
  const isRecord = cue === 'record-clone';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
      {/* Call Stack Column */}
      <div className="rounded-xl bg-slate-900/80 border border-cyan-500/35 p-3 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 flex justify-between">
          <span>Call Stack (Fast · LIFO)</span>
          <span className="font-mono text-emerald-300">0 B GC</span>
        </div>
        <div className="rounded-lg bg-cyan-950/50 border border-cyan-400/50 px-2.5 py-2 font-mono">
          <div className="text-[10px] text-cyan-300">p1 (struct Point)</div>
          <div className="text-white font-bold">{'{ X: 10, Y: 20 }'}</div>
        </div>
        {hasCopy && (
          <div className="rounded-lg bg-sky-950/50 border border-sky-400/50 px-2.5 py-2 font-mono transition-all">
            <div className="text-[10px] text-sky-300">p2 (independent copy!)</div>
            <div className="text-white font-bold">{'{ X: 99, Y: 20 }'}</div>
          </div>
        )}
        {hasHeap && (
          <div className="rounded-lg bg-purple-950/50 border border-purple-400/50 px-2.5 py-2 font-mono flex items-center justify-between">
            <div>
              <div className="text-[10px] text-purple-300">u1 &amp; u2 (refs)</div>
              <div className="text-amber-300 font-bold">ptr → 0x4A20</div>
            </div>
            <ArrowRight className="w-4 h-4 text-purple-400" />
          </div>
        )}
      </div>

      {/* Managed Heap Column */}
      <div className="rounded-xl bg-slate-900/80 border border-purple-500/35 p-3 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex justify-between">
          <span>Managed Heap (GC Tracked)</span>
          <span className="font-mono text-slate-400">Ref Objects</span>
        </div>
        {!hasHeap ? (
          <div className="h-24 rounded-lg border border-dashed border-slate-700 flex items-center justify-center text-[11px] text-slate-500">
            Empty — Value types stay on the Stack!
          </div>
        ) : (
          <>
            <div className="rounded-lg bg-purple-950/50 border border-purple-400/50 px-2.5 py-2 font-mono">
              <div className="text-[10px] text-amber-300">@ 0x4A20 · class User (Shared)</div>
              <div className="text-white font-bold">{'Name = "Grace"'}</div>
            </div>
            {isBoxing && (
              <div className="rounded-lg bg-rose-950/60 border border-rose-400/70 px-2.5 py-2 font-mono">
                <div className="text-[10px] text-rose-300 flex items-center gap-1 font-bold">
                  <AlertTriangle className="w-3 h-3" /> @ 0x4A80 · BOXED Point!
                </div>
                <div className="text-rose-100">Header + TypeTag + (10, 20)</div>
              </div>
            )}
            {isRecord && (
              <div className="rounded-lg bg-emerald-950/50 border border-emerald-400/60 px-2.5 py-2 font-mono">
                <div className="text-[10px] text-emerald-300">record Order (`with` clone)</div>
                <div className="text-white font-bold">Order(Id: 1, Total: 75m)</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

/* 2. OOP CITADEL — Interface Contract -> MethodTable Dispatch -> Sealed / Pattern Prism */
const OopCitadelDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const isSealed = cue === 'sealed-boost';
  const isPrism = cue === 'pattern-prism';

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-xl bg-purple-950/40 border border-purple-400/50 px-3 py-2 text-center font-mono">
        <span className="text-[10px] text-purple-300 uppercase block">Interface Contract</span>
        <strong className="text-white">INotifier.Send(string msg)</strong>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-900/90 border border-cyan-500/45 p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-cyan-300">EmailNotifier</span>
            {isSealed && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                SEALED · INLINED
              </span>
            )}
          </div>
          <div className="font-mono text-[11px] text-slate-300">Log(&quot;SMTP: &quot; + msg)</div>
        </div>
        <div className="rounded-xl bg-slate-900/90 border border-purple-500/45 p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-purple-300">PushNotifier</span>
            {isSealed && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                SEALED · INLINED
              </span>
            )}
          </div>
          <div className="font-mono text-[11px] text-slate-300">Log(&quot;PUSH: &quot; + msg)</div>
        </div>
      </div>

      {isPrism && (
        <div className="rounded-xl bg-amber-950/35 border border-amber-400/50 p-2.5 font-mono text-[11px] text-amber-100 flex flex-wrap gap-2 justify-between">
          <span>INotifier n → vtable</span>
          <span>string {'{Length:>0}'} → Raw</span>
          <span>_ → Ignored</span>
        </div>
      )}
    </div>
  );
};

/* 3. GENERICS & COLLECTIONS — Reified <T> + O(1) Hash Buckets */
const GenericsDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const highlightBucket = cue === 'hash-bucket';
  const isVariance = cue === 'variance-flow';

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-indigo-950/40 border border-indigo-400/40 px-3 py-2 font-mono">
        <span className="text-indigo-200 font-bold">Cache&lt;T&gt; where T : class</span>
        <span className="text-[11px] text-cyan-300">
          {isVariance ? 'out T = Producer · in T = Consumer' : 'hash("user_42") % 4 = Bucket #1'}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 font-mono text-center">
        {['Bucket 0', 'Bucket 1', 'Bucket 2', 'Bucket 3'].map((b, idx) => {
          const hit = highlightBucket && idx === 1;
          return (
            <div
              key={b}
              className={`rounded-xl p-2.5 border transition-all ${
                hit
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 scale-[1.03]'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400'
              }`}
            >
              <div className="text-[10px] opacity-75">{b}</div>
              <div className="font-bold mt-1 text-[11px]">
                {idx === 1 ? 'user_42 ✓' : idx === 3 ? 'cfg_1' : 'empty'}
              </div>
              {hit && <div className="text-[9px] text-emerald-300 mt-0.5">O(1) HIT!</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 4. LINQ FACTORY — Deferred Streaming Pipeline */
const LinqDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const idle = cue === 'linq-idle';
  const activeStage =
    cue === 'linq-filter' ? 1 : cue === 'linq-project' ? 2 : cue === 'linq-materialize' ? 3 : 0;

  const stages = [
    { name: 'Source', detail: '1,000 Orders', badge: idle ? 'Paused' : 'Pulling' },
    { name: '.Where()', detail: 'Total > 100m', badge: activeStage >= 1 ? 'Filtering' : 'Idle' },
    { name: '.Select()', detail: '→ CustomerId', badge: activeStage >= 2 ? 'Projecting' : 'Idle' },
    { name: '.Take(3).ToList()', detail: 'Stops at 3!', badge: activeStage >= 3 ? '3 Items ✓' : 'Waiting' },
  ];

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stages.map((st, idx) => {
          const lit = !idle && idx <= activeStage;
          return (
            <div
              key={st.name}
              className={`rounded-xl p-2.5 border transition-all ${
                lit
                  ? 'bg-emerald-950/45 border-emerald-400/70 text-white'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-mono font-bold text-[11px] text-cyan-300">{st.name}</div>
              <div className="text-[10px] mt-0.5">{st.detail}</div>
              <div className="mt-1.5 inline-block px-1.5 py-0.5 rounded bg-slate-950/80 text-[9px] font-mono text-amber-300">
                {st.badge}
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-[11px] font-mono text-slate-300 bg-slate-900/70 rounded-lg px-3 py-1.5 border border-slate-800">
        {idle
          ? '⚡ Deferred Execution: 0 of 1,000 orders touched until .ToList() pulls!'
          : '✓ Streaming 1 item at a time — 0 intermediate arrays, stops immediately after 3 matches!'}
      </div>
    </div>
  );
};

/* 5. ASYNC HARBOR — ThreadPool Workers vs Non-Blocking OS I/O */
const AsyncDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const yielding = cue === 'async-yield';
  const resumed = cue === 'async-resume';
  const canceled = cue === 'async-cancel';

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div
          className={`rounded-xl p-3 border ${
            yielding
              ? 'bg-emerald-950/45 border-emerald-400/70'
              : 'bg-slate-900/85 border-cyan-500/40'
          }`}
        >
          <div className="text-[10px] text-cyan-300 uppercase">ThreadPool Worker #4</div>
          <div className="font-bold text-white mt-1">
            {yielding
              ? 'FREED → Serving User #89!'
              : resumed
                ? 'Worker #7 Resumed Continuation'
                : 'Dispatched 2 Async Tasks'}
          </div>
          <div className="text-[10px] text-emerald-300 mt-1">Blocked Threads: 0</div>
        </div>

        <div
          className={`rounded-xl p-3 border ${
            canceled
              ? 'bg-rose-950/45 border-rose-400/70'
              : 'bg-slate-900/85 border-amber-500/40'
          }`}
        >
          <div className="text-[10px] text-amber-300 uppercase">OS Network I/O (No Thread!)</div>
          <div className="space-y-1 mt-1 text-[11px]">
            <div className="flex justify-between">
              <span>GetUserAsync(ct)</span>
              <span className={canceled ? 'text-rose-300' : 'text-emerald-300'}>
                {canceled ? 'Aborted' : resumed ? '120ms ✓' : 'In-Flight...'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>GetOrdersAsync(ct)</span>
              <span className={canceled ? 'text-rose-300' : 'text-emerald-300'}>
                {canceled ? 'Aborted' : resumed ? '150ms ✓' : 'In-Flight...'}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="text-[11px] text-cyan-200 bg-slate-900/70 rounded-lg px-3 py-1.5 border border-slate-800">
        Total Latency: max(120ms, 150ms) = <strong>150ms</strong> (instead of 270ms sequential!)
      </div>
    </div>
  );
};

/* 6. DI HUB — Singleton / Scoped / Transient & Captive Alarm */
const DiDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const captive = cue === 'di-captive';
  return (
    <div className="space-y-2.5 text-xs">
      <div
        className={`rounded-xl p-3 border flex items-center justify-between ${
          captive
            ? 'bg-rose-950/55 border-rose-400 text-rose-100'
            : 'bg-purple-950/45 border-purple-400/60 text-purple-100'
        }`}
      >
        <div>
          <div className="text-[10px] font-bold uppercase">
            {captive ? '🚨 CAPTIVE DEPENDENCY ALARM' : 'Root Container · Singleton'}
          </div>
          <div className="font-mono font-bold text-white">
            {captive
              ? 'Singleton ReportWorker trapped Scoped AppDbContext!'
              : 'ICache (1 shared thread-safe instance forever)'}
          </div>
        </div>
        {captive && <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />}
      </div>

      <div className="grid grid-cols-2 gap-2.5 font-mono">
        {['HTTP Request #1', 'HTTP Request #2'].map((req, i) => (
          <div
            key={req}
            className="rounded-xl bg-slate-900/85 border border-cyan-500/40 p-2.5 space-y-1"
          >
            <div className="text-[10px] text-cyan-300 font-bold">{req}</div>
            <div className="text-[11px] text-white">Scoped: DbContext #{i === 0 ? 'A' : 'B'}</div>
            <div className="text-[10px] text-amber-300">Transient: SmtpSender (new)</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 7. DESIGN PATTERNS — Nested Decorator Onion + Strategy Core */
const DesignPatternsDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const dec = cue === 'pattern-decorator';
  const chain = cue === 'pattern-chain';

  return (
    <div className="space-y-2.5 text-xs">
      <div
        className={`rounded-2xl p-3 border transition-all ${
          dec ? 'bg-purple-950/45 border-purple-400' : 'bg-slate-900/75 border-slate-700'
        }`}
      >
        <div className="text-[10px] font-bold text-purple-300 mb-2">
          Outer Decorator: CachedPricing : IPricingStrategy
        </div>
        <div className="rounded-xl bg-emerald-950/35 border border-emerald-400/50 p-2.5">
          <div className="text-[10px] font-bold text-emerald-300 mb-1.5">
            Inner Strategy Core (Unmodified!)
          </div>
          <div className="rounded-lg bg-amber-500/20 border border-amber-400/60 px-3 py-1.5 font-mono font-bold text-amber-100 text-center">
            VipPricing.Calc(order) — Swappable via DI!
          </div>
        </div>
      </div>
      {chain && (
        <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-cyan-200 bg-slate-900/80 rounded-xl p-2 border border-slate-800">
          <span>AuthHandler</span>
          <ArrowRight className="w-3 h-3 text-amber-400" />
          <span>RateLimit</span>
          <ArrowRight className="w-3 h-3 text-amber-400" />
          <span>Endpoint</span>
        </div>
      )}
    </div>
  );
};

/* 8. CLR STACK & GC ISLAND — Gen 0 / Gen 1 / Gen 2 + LOH + Sweeper */
const ClrGcDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const isSweep = cue === 'gc-sweep';
  const isLoh = cue === 'gc-loh';
  const isDispose = cue === 'gc-dispose';

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/45 p-2.5 space-y-1.5">
          <div className="text-[10px] text-emerald-300 font-bold">Gen 0 (Fast)</div>
          <div
            className={`px-2 py-1 rounded text-[10px] border ${
              isSweep
                ? 'bg-slate-900/60 border-dashed border-slate-600 text-slate-500 line-through'
                : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-100'
            }`}
          >
            temp (1 KB) {isSweep ? 'SWEPT!' : ''}
          </div>
        </div>

        <div className="rounded-xl bg-purple-950/35 border border-purple-500/45 p-2.5 space-y-1.5">
          <div className="text-[10px] text-purple-300 font-bold">Gen 1</div>
          <div className="px-2 py-1 rounded bg-purple-500/25 border border-purple-400/50 text-[10px] text-purple-100">
            {isSweep ? 'Survivor Promoted ↑' : 'Buffer Objects'}
          </div>
        </div>

        <div
          className={`rounded-xl p-2.5 border space-y-1.5 ${
            isLoh
              ? 'bg-rose-950/55 border-rose-400 text-rose-100'
              : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
          }`}
        >
          <div className="text-[10px] font-bold">Gen 2 + LOH</div>
          <div className="px-2 py-1 rounded bg-slate-950/70 text-[10px]">
            big (100 KB ≥ 85 KB!)
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-slate-900/80 border border-slate-800 px-3 py-1.5 text-[11px] flex items-center justify-between">
        <span className="text-slate-300">Unmanaged File Handle (`using var file`):</span>
        <span className={isDispose ? 'text-emerald-300 font-bold' : 'text-amber-300'}>
          {isDispose ? 'Dispose() Called ✓' : 'Open Handle'}
        </span>
      </div>
    </div>
  );
};

/* 9. CONCURRENCY & CHANNELS — Lock Gate + Bounded 3-Slot Channel */
const ConcurrencyDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const isFull = cue === 'con-channel';
  const isDrain = cue === 'con-drain';
  const isLock = cue === 'con-lock';

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="rounded-xl bg-slate-900/85 border border-amber-500/40 px-3 py-2 flex items-center justify-between">
        <span className="text-cyan-300">Thread A</span>
        <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 flex items-center gap-1">
          <Lock className="w-3 h-3" /> {isLock ? 'SemaphoreSlim(1,1) LOCKED' : 'Sync Gate'}
        </span>
        <span className="text-purple-300">Thread B</span>
      </div>

      <div className="rounded-xl bg-slate-900/85 border border-cyan-500/40 p-2.5 space-y-2">
        <div className="flex justify-between text-[10px]">
          <span className="text-cyan-300 font-bold">Bounded Channel&lt;Job&gt; (Capacity: 3)</span>
          <span className={isFull ? 'text-amber-300 font-bold' : 'text-emerald-300'}>
            {isFull ? '3/3 FULL → Backpressure!' : isDrain ? 'Consumer Draining ✓' : 'Streaming'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {['Job #1', 'Job #2', 'Job #3'].map((j, i) => (
            <div
              key={j}
              className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                isDrain && i === 2
                  ? 'bg-slate-950 border-dashed border-slate-700 text-slate-500'
                  : 'bg-orange-500/20 border-orange-400/60 text-orange-200'
              }`}
            >
              {isDrain && i === 2 ? 'Free Slot' : j}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 10. ASP.NET CORE GATEWAY — Russian-Doll Middleware Pipeline */
const AspNetDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const shortCircuit = cue === 'asp-shortcircuit';
  const rings = [
    { label: '1. ExceptionHandler', status: 'Pass →' },
    { label: '2. Authentication', status: shortCircuit ? '401 STOP!' : 'User OK →' },
    { label: '3. Authorization', status: shortCircuit ? 'Skipped' : 'Policy OK →' },
    { label: '4. Minimal API', status: shortCircuit ? 'Never Reached' : '200 OK ✓' },
  ];

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {rings.map((r, i) => {
          const blocked = shortCircuit && i === 1;
          const skipped = shortCircuit && i > 1;
          return (
            <div
              key={r.label}
              className={`rounded-xl p-2.5 border ${
                blocked
                  ? 'bg-rose-950/60 border-rose-400 text-rose-100'
                  : skipped
                    ? 'bg-slate-950/50 border-slate-800 text-slate-600'
                    : 'bg-teal-950/35 border-teal-400/50 text-teal-100'
              }`}
            >
              <div className="text-[10px] font-bold">{r.label}</div>
              <div className="text-[11px] mt-1 font-extrabold">{r.status}</div>
            </div>
          );
        })}
      </div>
      <div className="text-[11px] text-emerald-300 bg-slate-900/75 rounded-lg px-3 py-1.5 border border-slate-800 flex items-center gap-1.5">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        IHttpClientFactory: Pooled sockets · IOptionsMonitor: Live config reload
      </div>
    </div>
  );
};

/* 11. EF CORE DATA VAULT — Change Tracker vs AsNoTracking + SQL Preview */
const EfCoreDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const noTrack = cue === 'ef-notracking';
  const trackSave = cue === 'ef-track-save';

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-slate-900/85 border border-blue-500/40 p-2.5 space-y-1">
          <div className="text-[10px] text-blue-300 font-bold flex items-center gap-1">
            <Layers className="w-3 h-3" /> EF Core Change Tracker
          </div>
          <div className={noTrack ? 'text-emerald-300 font-bold' : 'text-amber-200 font-bold'}>
            {noTrack
              ? 'BYPASSED (0 RAM Snapshots!)'
              : trackSave
                ? 'Order #42: Unchanged → Modified'
                : 'Projected DTOs (No Tracking)'}
          </div>
        </div>
        <div className="rounded-xl bg-slate-900/85 border border-cyan-500/40 p-2.5 space-y-1">
          <div className="text-[10px] text-cyan-300 font-bold flex items-center gap-1">
            <Database className="w-3 h-3" /> SQL Round-Trips
          </div>
          <div className="text-emerald-300 font-bold">
            {trackSave ? '1 targeted UPDATE Orders SET Status=@p0' : '1 SQL query (Zero N+1 storm!)'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 12. ZERO-ALLOC EXPRESS — Contiguous char[] Cells + Sliding ReadOnlySpan<char> Bracket */
const ZeroAllocDiagram: React.FC<{ cue: string; step: number }> = ({ cue }) => {
  const chars = 'ORD-2026-99'.split('');
  const isBad = cue === 'za-alloc-bad';
  const isSlice = cue === 'za-span-slice' || cue === 'za-memory-async' || cue === 'za-aot';

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="flex items-center justify-between text-[10px]">
        <span className="text-lime-300 font-bold flex items-center gap-1">
          <Zap className="w-3.5 h-3.5" /> Contiguous String Memory Buffer
        </span>
        <span className={isBad ? 'text-rose-400 font-bold' : 'text-emerald-300 font-bold'}>
          {isBad ? 'Split(): ~144 B Heap Alloc!' : 'Span.Slice(4, 4): 0 Bytes Allocated!'}
        </span>
      </div>

      <div className="grid grid-cols-11 gap-1 text-center">
        {chars.map((ch, idx) => {
          const inSlice = isSlice && idx >= 4 && idx <= 7;
          return (
            <div
              key={idx}
              className={`py-2 rounded-lg border font-bold transition-all ${
                inSlice
                  ? 'bg-lime-500/25 border-lime-400 text-lime-200 -translate-y-0.5 shadow-md shadow-lime-900/40'
                  : isBad
                    ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <div className="text-[11px]">{ch}</div>
              <div className="text-[8px] opacity-60">{idx}</div>
            </div>
          );
        })}
      </div>

      {cue === 'za-aot' && (
        <div className="rounded-lg bg-emerald-950/40 border border-emerald-400/45 px-3 py-1.5 text-[11px] text-emerald-200 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          Native AOT + Source Generators: &lt;15ms cold start, zero reflection!
        </div>
      )}
    </div>
  );
};

/* 13. RESILIENCE & RATE-LIMITING BASTION — Circuit Breaker + Jittered Retry Pipeline */
const ResilienceDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const isOpen = cue === 'res-breaker-open';
  const isJitter = cue === 'res-jitter';
  const isRate = cue === 'res-ratelimit';

  const stages = [
    { name: 'Total Timeout', detail: '10s Outer Cap', tone: 'purple' },
    { name: 'Retry + Jitter', detail: isJitter ? '1.8s → 4.3s → 7.9s' : 'Max 3 Tries', tone: 'amber' },
    { name: 'Circuit Breaker', detail: isOpen ? 'OPEN · Fail Fast!' : 'Closed (Healthy)', tone: isOpen ? 'rose' : 'emerald' },
    { name: 'Attempt Timeout', detail: '2s Per Call', tone: 'cyan' },
  ];

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stages.map((s) => (
          <div
            key={s.name}
            className={`rounded-xl p-2.5 border ${
              s.tone === 'rose'
                ? 'bg-rose-950/55 border-rose-400 text-rose-100'
                : s.tone === 'amber'
                  ? 'bg-amber-950/35 border-amber-400/60 text-amber-100'
                  : s.tone === 'emerald'
                    ? 'bg-emerald-950/35 border-emerald-400/50 text-emerald-100'
                    : 'bg-slate-900/85 border-cyan-500/40 text-cyan-100'
            }`}
          >
            <div className="text-[10px] font-bold">{s.name}</div>
            <div className="text-[11px] font-extrabold mt-1">{s.detail}</div>
          </div>
        ))}
      </div>
      <div className="rounded-lg bg-slate-900/80 border border-slate-800 px-3 py-1.5 text-[11px] flex items-center justify-between">
        <span className="text-slate-300">
          {isRate ? 'Inbound Token Bucket Limiter:' : 'Idempotency-Key + Jitter Guard:'}
        </span>
        <span className={isOpen ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
          {isRate ? 'Burst OK · Excess → 429' : isOpen ? 'Protecting Downstream (0ms fail-fast)' : 'No Thundering Herd ✓'}
        </span>
      </div>
    </div>
  );
};

/* 14. gRPC & REAL-TIME STREAMING HUB — Protobuf vs JSON + Bi-Di HTTP/2 + SignalR */
const GrpcStreamingDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const isDeadline = cue === 'grpc-deadline';
  const isSignalR = cue === 'grpc-signalr';

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-cyan-950/40 border border-cyan-400/50 p-2.5 space-y-1">
          <div className="text-[10px] text-cyan-300 font-bold">Internal: gRPC (HTTP/2 + Protobuf)</div>
          <div className="text-white font-bold">28 B binary (vs 142 B JSON!)</div>
          <div className="text-[10px] text-emerald-300">
            {isDeadline ? '⚠ Deadline 2000ms propagated on wire!' : 'Bi-Di Stream · Single Multiplexed Conn'}
          </div>
        </div>
        <div
          className={`rounded-xl p-2.5 border space-y-1 ${
            isSignalR
              ? 'bg-emerald-950/45 border-emerald-400/70'
              : 'bg-slate-900/85 border-purple-500/40'
          }`}
        >
          <div className="text-[10px] text-purple-300 font-bold">Edge Push: SignalR + Redis Backplane</div>
          <div className="text-white font-bold">Pod 1 ↔ Redis ↔ Pod 2..4</div>
          <div className="text-[10px] text-cyan-300">Live WebSockets to 20,000 Browsers ✓</div>
        </div>
      </div>
    </div>
  );
};

/* 15. MICROSERVICES & EVENT MESH — Transactional Outbox + HybridCache Stampede Shield */
const MicroservicesMeshDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const isDual = cue === 'ms-dualwrite';
  const isCache = cue === 'ms-hybridcache';

  return (
    <div className="space-y-2.5 text-xs font-mono">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div
          className={`rounded-xl p-2.5 border space-y-1 ${
            isDual
              ? 'bg-rose-950/55 border-rose-400 text-rose-100'
              : 'bg-emerald-950/35 border-emerald-400/60 text-emerald-100'
          }`}
        >
          <div className="text-[10px] font-bold uppercase">
            {isDual ? '🚨 Dual-Write Crash Risk' : '✓ Atomic SQL Transactional Outbox'}
          </div>
          <div className="font-bold text-white">
            {isDual ? 'SQL Saved ✓ · Broker Lost ✗' : 'Orders + OutboxMessages (1 ACID Tx)'}
          </div>
          <div className="text-[10px] opacity-85">Relay → Kafka → Idempotent Inbox ✓</div>
        </div>

        <div
          className={`rounded-xl p-2.5 border space-y-1 ${
            isCache
              ? 'bg-purple-950/55 border-purple-400 text-purple-100'
              : 'bg-slate-900/85 border-slate-700 text-slate-200'
          }`}
        >
          <div className="text-[10px] font-bold text-purple-300 uppercase">.NET 9 HybridCache Shield</div>
          <div className="font-bold text-white">500 Misses → 1 SQL Query!</div>
          <div className="text-[10px] text-cyan-300">L1 In-Memory + L2 Redis + Tag Evict</div>
        </div>
      </div>
    </div>
  );
};

/* 16. OBSERVABILITY & ASPIRE OBSERVATORY — Distributed Trace Waterfall + K8s Probes */
const ObservabilityAspireDiagram: React.FC<{ cue: string }> = ({ cue }) => {
  const isAspire = cue === 'obs-aspire';
  const spans = [
    { label: 'API Gateway', ms: '185ms', left: '0%', width: '100%', color: 'bg-cyan-500/70' },
    { label: 'OrderSvc', ms: '142ms', left: '12%', width: '76%', color: 'bg-purple-500/75' },
    { label: 'gRPC Inventory', ms: '48ms', left: '22%', width: '28%', color: 'bg-emerald-500/75' },
    { label: 'Postgres SQL', ms: '64ms', left: '52%', width: '34%', color: 'bg-amber-400/85' },
  ];

  return (
    <div className="space-y-2 text-xs font-mono">
      <div className="space-y-1.5">
        {spans.map((s) => (
          <div key={s.label} className="grid grid-cols-12 items-center gap-2 text-[10px]">
            <span className="col-span-4 text-slate-300 truncate">{s.label}</span>
            <div className="col-span-6 h-3 rounded bg-slate-900 relative overflow-hidden">
              <div
                className={`absolute top-0 bottom-0 rounded ${s.color}`}
                style={{ left: s.left, width: s.width }}
              />
            </div>
            <span className="col-span-2 text-right text-amber-300">{s.ms}</span>
          </div>
        ))}
      </div>
      <div className="rounded-lg bg-slate-900/80 border border-slate-800 px-3 py-1.5 text-[10px] flex flex-wrap justify-between gap-2 text-slate-300">
        <span>
          <strong className={isAspire ? 'text-cyan-300' : 'text-slate-200'}>/alive:</strong> Self-Only ·{' '}
          <strong className={isAspire ? 'text-emerald-300' : 'text-slate-200'}>/health:</strong> DB + Redis
        </span>
        <span className="text-amber-300">[LoggerMessage] = 0 B alloc</span>
      </div>
    </div>
  );
};
