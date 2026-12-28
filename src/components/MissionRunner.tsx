import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  BugFixMission,
  DistrictId,
  FillBlankMission,
  Mission,
  PredictMission,
  WireOrderMission,
} from '../types/game';
import { sfx } from '../engine/sfx';
import { CodeBlock } from './CodeBlock';
import { RichText } from './RichText';

interface MissionRunnerProps {
  mission: Mission;
  isCompleted: boolean;
  isWideFocus?: boolean;
  earnedToolIds?: DistrictId[];
  onComplete: (xp: number) => void;
}

export const MissionRunner: React.FC<MissionRunnerProps> = ({
  mission,
  isCompleted,
  isWideFocus = false,
  earnedToolIds = [],
  onComplete,
}) => {
  switch (mission.kind) {
    case 'predict':
      return (
        <PredictView
          key={mission.id}
          mission={mission}
          isCompleted={isCompleted}
          isWideFocus={isWideFocus}
          earnedToolIds={earnedToolIds}
          onComplete={onComplete}
        />
      );
    case 'fill-blank':
      return (
        <FillBlankView
          key={mission.id}
          mission={mission}
          isCompleted={isCompleted}
          isWideFocus={isWideFocus}
          earnedToolIds={earnedToolIds}
          onComplete={onComplete}
        />
      );
    case 'bug-fix':
      return (
        <BugFixView
          key={mission.id}
          mission={mission}
          isCompleted={isCompleted}
          isWideFocus={isWideFocus}
          earnedToolIds={earnedToolIds}
          onComplete={onComplete}
        />
      );
    case 'wire-order':
      return (
        <WireOrderView
          key={mission.id}
          mission={mission}
          isCompleted={isCompleted}
          isWideFocus={isWideFocus}
          earnedToolIds={earnedToolIds}
          onComplete={onComplete}
        />
      );
  }
};

/* ---------------- 1. PREDICT MISSION ---------------- */
const PredictView: React.FC<{
  mission: PredictMission;
  isCompleted: boolean;
  isWideFocus: boolean;
  earnedToolIds: DistrictId[];
  onComplete: (xp: number) => void;
}> = ({ mission, isCompleted, isWideFocus, earnedToolIds, onComplete }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [eliminatedIdx, setEliminatedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>(
    isCompleted ? 'correct' : 'idle'
  );

  const hasPrism =
    earnedToolIds.includes('oop-citadel') || earnedToolIds.includes('grpc-streaming-hub');
  const hasHintTool =
    earnedToolIds.includes('type-foundry') ||
    earnedToolIds.includes('generics-arena') ||
    earnedToolIds.includes('di-hub') ||
    earnedToolIds.includes('efcore-vault') ||
    earnedToolIds.includes('observability-aspire');

  const activatePrism = () => {
    if (!hasPrism || eliminatedIdx !== null || status === 'correct') return;
    const wrongIndices = mission.options
      .map((_, i) => i)
      .filter((i) => i !== mission.correctIndex);
    if (wrongIndices.length > 0) {
      sfx.step();
      setEliminatedIdx(wrongIndices[0]);
    }
  };

  const handleCheck = (idx: number) => {
    setSelected(idx);
    if (idx === mission.correctIndex) {
      setStatus('correct');
      sfx.success();
      onComplete(mission.xp);
    } else {
      setStatus('wrong');
      sfx.error();
    }
  };

  return (
    <div className={isWideFocus ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : 'space-y-3'}>
      <div className={isWideFocus ? 'lg:col-span-7 space-y-3' : 'space-y-3'}>
        <p className="text-sm text-slate-200 leading-relaxed">
          <RichText text={mission.prompt} />
        </p>
        <CodeBlock code={mission.code} comfortable={isWideFocus} />
      </div>

      <div className={isWideFocus ? 'lg:col-span-5 space-y-2.5' : 'space-y-2.5'}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
            Choose Expected Behavior
          </div>
          {status !== 'correct' && (
            <div className="flex items-center gap-1.5">
              {hasPrism ? (
                <button
                  type="button"
                  onClick={activatePrism}
                  disabled={eliminatedIdx !== null}
                  className="px-2 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 disabled:opacity-40 border border-purple-400/50 text-[10px] font-bold text-purple-200 flex items-center gap-1"
                  title="Vtable Prism: Eliminate 1 wrong choice"
                >
                  <Wrench className="w-3 h-3" /> Vtable Prism 50/50
                </button>
              ) : null}
              {hasHintTool ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setShowHint(true);
                  }}
                  className="px-2 py-1 rounded-lg bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-400/40 text-[10px] font-bold text-cyan-200 flex items-center gap-1"
                  title="Stack Caliper: Guided Hint"
                >
                  <Lightbulb className="w-3 h-3 text-amber-300" /> Tool Hint
                </button>
              ) : null}
            </div>
          )}
        </div>

        {showHint && status !== 'correct' && (
          <div className="rounded-xl bg-amber-950/35 border border-amber-500/40 px-3 py-2 text-[11px] text-amber-100">
            <strong className="text-amber-300">Toolkit Hint: </strong>
            <RichText text={mission.explanation.split('.')[0] + '.'} />
          </div>
        )}

        <div className="space-y-2">
          {mission.options.map((opt, idx) => {
            const isEliminated = idx === eliminatedIdx;
            const isRight = status === 'correct' && idx === mission.correctIndex;
            const isWrongChoice = status === 'wrong' && idx === selected;
            return (
              <button
                key={idx}
                disabled={isEliminated}
                onClick={() => handleCheck(idx)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-2.5 ${
                  isEliminated
                    ? 'bg-slate-950/40 border-slate-800 text-slate-600 line-through opacity-50 cursor-not-allowed'
                    : isRight
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : isWrongChoice
                        ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                        : 'bg-slate-900/75 border-slate-700/80 hover:border-cyan-400/60 hover:bg-slate-800/80 text-slate-200'
                }`}
              >
                <span className="w-5 h-5 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center text-[11px] font-mono shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>
                  <RichText text={opt} />
                </span>
              </button>
            );
          })}
        </div>
        <FeedbackBanner status={status} explanation={mission.explanation} xp={mission.xp} />
      </div>
    </div>
  );
};

/* ---------------- 2. FILL-BLANK MISSION ---------------- */
const FillBlankView: React.FC<{
  mission: FillBlankMission;
  isCompleted: boolean;
  isWideFocus: boolean;
  earnedToolIds: DistrictId[];
  onComplete: (xp: number) => void;
}> = ({ mission, isCompleted, isWideFocus, earnedToolIds, onComplete }) => {
  const [filled, setFilled] = useState<(string | null)[]>(
    isCompleted ? mission.blanks.map((b) => b.answer) : mission.blanks.map(() => null)
  );
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>(
    isCompleted ? 'correct' : 'idle'
  );

  const pickToken = (token: string) => {
    sfx.click();
    const next = [...filled];
    const target = next[activeSlot] === null ? activeSlot : next.findIndex((x) => x === null);
    const slotIdx = target >= 0 ? target : activeSlot;
    next[slotIdx] = token;
    setFilled(next);
    setStatus('idle');
    const nextEmpty = next.findIndex((x) => x === null);
    if (nextEmpty >= 0) setActiveSlot(nextEmpty);
  };

  const verify = () => {
    const allCorrect = mission.blanks.every(
      (b, idx) => (filled[idx] || '').trim() === b.answer
    );
    if (allCorrect) {
      setStatus('correct');
      sfx.success();
      onComplete(mission.xp);
    } else {
      setStatus('wrong');
      sfx.error();
    }
  };

  const parts = mission.codeTemplate.split(/(\{\{\d+\}\})/g);

  return (
    <div className={isWideFocus ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : 'space-y-3'}>
      <div className={isWideFocus ? 'lg:col-span-7 space-y-3' : 'space-y-3'}>
        <p className="text-sm text-slate-200 leading-relaxed">
          <RichText text={mission.prompt} />
        </p>

        <div
          className={`rounded-xl bg-[#070C1A] border border-slate-800 p-4 font-mono leading-loose overflow-x-auto whitespace-pre ${
            isWideFocus ? 'text-[13px]' : 'text-[12px]'
          }`}
        >
          {parts.map((part, i) => {
            const m = part.match(/^\{\{(\d+)\}\}$/);
            if (!m) {
              return (
                <span key={i} className="text-slate-200">
                  {part}
                </span>
              );
            }
            const slotIdx = Number(m[1]);
            const val = filled[slotIdx];
            const isCurrent = activeSlot === slotIdx;
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setActiveSlot(slotIdx);
                  const next = [...filled];
                  next[slotIdx] = null;
                  setFilled(next);
                  setStatus('idle');
                }}
                title={mission.blanks[slotIdx]?.hint}
                className={`inline-flex items-center px-2.5 py-0.5 mx-0.5 rounded-md border text-xs font-bold transition-all ${
                  status === 'correct'
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : isCurrent
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 ring-2 ring-cyan-400/30'
                      : val
                        ? 'bg-purple-500/25 border-purple-400 text-purple-100'
                        : 'bg-slate-800/80 border-dashed border-slate-500 text-slate-400'
                }`}
              >
                {val || `___ #${slotIdx + 1}`}
              </button>
            );
          })}
        </div>
      </div>

      <div className={isWideFocus ? 'lg:col-span-5 space-y-3.5' : 'space-y-3'}>
        <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3 space-y-1.5 text-xs text-slate-300">
          <div className="text-[10px] uppercase tracking-wider font-bold text-cyan-400">
            Slot Hints
          </div>
          {mission.blanks.map((b, i) => (
            <div key={i}>
              <strong className="text-amber-300">#{i + 1}:</strong> {b.hint}
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
            Click Token to Insert
          </div>
          <div className="flex flex-wrap gap-2">
            {mission.tokenBank.map((token) => (
              <button
                key={token}
                type="button"
                onClick={() => pickToken(token)}
                className="px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-purple-600/30 border border-slate-700 hover:border-purple-400 font-mono text-xs text-cyan-200 transition-all"
              >
                {token}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={verify}
            disabled={filled.some((x) => !x)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 disabled:opacity-40 text-xs font-bold text-white shadow-lg shadow-purple-900/30 transition-all"
          >
            Compile &amp; Verify
          </button>
          <button
            type="button"
            onClick={() => {
              setFilled(mission.blanks.map(() => null));
              setActiveSlot(0);
              setStatus('idle');
            }}
            className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <FeedbackBanner status={status} explanation={mission.explanation} xp={mission.xp} />
      </div>
    </div>
  );
};

/* ---------------- 3. BUG-FIX MISSION ---------------- */
const BugFixView: React.FC<{
  mission: BugFixMission;
  isCompleted: boolean;
  isWideFocus: boolean;
  earnedToolIds: DistrictId[];
  onComplete: (xp: number) => void;
}> = ({ mission, isCompleted, isWideFocus, earnedToolIds, onComplete }) => {
  const [selectedLine, setSelectedLine] = useState<number | null>(
    isCompleted ? mission.bugLineIndex : null
  );
  const [lineError, setLineError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>(
    isCompleted ? 'correct' : 'idle'
  );

  const hasScanner =
    earnedToolIds.includes('clr-gc-island') || earnedToolIds.includes('microservices-mesh');
  const lineFound = selectedLine === mission.bugLineIndex;

  const handleSelectLine = (idx: number) => {
    setSelectedLine(idx);
    if (idx === mission.bugLineIndex) {
      setLineError(null);
      sfx.step();
    } else {
      setLineError(`Line ${idx + 1} is fine — look closer for the .NET runtime bug or anti-pattern!`);
      sfx.error();
    }
  };

  const handleChooseFix = (isCorrect: boolean) => {
    if (isCorrect) {
      setStatus('correct');
      sfx.success();
      onComplete(mission.xp);
    } else {
      setStatus('wrong');
      sfx.error();
    }
  };

  return (
    <div className={isWideFocus ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : 'space-y-3'}>
      <div className={isWideFocus ? 'lg:col-span-7 space-y-3' : 'space-y-3'}>
        <p className="text-sm text-slate-200 leading-relaxed">
          <RichText text={mission.prompt} />
        </p>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-[11px] text-cyan-300 font-medium">
            Step 1: Click the buggy line in the code below
          </div>
          {!lineFound && hasScanner && (
            <button
              type="button"
              onClick={() => {
                sfx.step();
                setSelectedLine(mission.bugLineIndex);
                setLineError(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-[10px] font-bold text-rose-200 flex items-center gap-1"
            >
              <ScanSearch className="w-3.5 h-3.5" /> Use GC Sweeper Beam
            </button>
          )}
        </div>
        <CodeBlock
          code={mission.codeLines.join('\n')}
          selectableLines
          comfortable={isWideFocus}
          selectedLineIndex={selectedLine}
          highlightBugIndex={status === 'correct' ? mission.bugLineIndex : null}
          onSelectLine={handleSelectLine}
        />
      </div>

      <div className={isWideFocus ? 'lg:col-span-5 space-y-3' : 'space-y-3'}>
        {lineError && (
          <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
            {lineError}
          </div>
        )}

        {!lineFound ? (
          <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-4 text-xs text-slate-400 leading-relaxed">
            Inspect each C# line on the left and click the line containing the runtime bug, leak, or performance trap to unlock patch options.
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-[11px] text-emerald-300 font-semibold">
              Bug spotted on Line {mission.bugLineIndex + 1}! Step 2: Choose the production-grade fix:
            </div>
            {mission.fixes.map((fix, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleChooseFix(fix.isCorrect)}
                className={`w-full text-left p-3 rounded-xl border transition-all ${
                  status === 'correct' && fix.isCorrect
                    ? 'bg-emerald-500/20 border-emerald-400'
                    : 'bg-slate-900/80 border-slate-700 hover:border-cyan-400/70'
                }`}
              >
                <div className="text-xs font-semibold text-slate-100">
                  <RichText text={fix.label} />
                </div>
                <div className="mt-1 font-mono text-[11px] text-cyan-300 bg-slate-950/70 px-2 py-1 rounded overflow-x-auto">
                  {fix.code.trim()}
                </div>
              </button>
            ))}
          </div>
        )}

        <FeedbackBanner status={status} explanation={mission.explanation} xp={mission.xp} />
      </div>
    </div>
  );
};

/* ---------------- 4. WIRE-ORDER MISSION ---------------- */
const WireOrderView: React.FC<{
  mission: WireOrderMission;
  isCompleted: boolean;
  isWideFocus: boolean;
  earnedToolIds: DistrictId[];
  onComplete: (xp: number) => void;
}> = ({ mission, isCompleted, isWideFocus, earnedToolIds, onComplete }) => {
  const [order, setOrder] = useState<string[]>(() => {
    if (isCompleted) return [...mission.correctOrder];
    const ids = mission.items.map((x) => x.id);
    if (ids.length >= 2) {
      return [...ids.slice(1), ids[0]].reverse();
    }
    return ids;
  });
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>(
    isCompleted ? 'correct' : 'idle'
  );

  useEffect(() => {
    if (isCompleted) {
      setOrder([...mission.correctOrder]);
      setStatus('correct');
    }
  }, [isCompleted, mission.correctOrder]);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    sfx.click();
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrder(next);
    setStatus('idle');
  };

  const verify = () => {
    const ok = order.every((id, idx) => id === mission.correctOrder[idx]);
    if (ok) {
      setStatus('correct');
      sfx.success();
      onComplete(mission.xp);
    } else {
      setStatus('wrong');
      sfx.error();
    }
  };

  const itemMap = new Map(mission.items.map((x) => [x.id, x]));

  return (
    <div className={isWideFocus ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : 'space-y-3'}>
      <div className={isWideFocus ? 'lg:col-span-7 space-y-2.5' : 'space-y-2.5'}>
        <p className="text-sm text-slate-200 leading-relaxed">
          <RichText text={mission.prompt} />
        </p>
        <div className="space-y-2">
          {order.map((id, idx) => {
            const item = itemMap.get(id);
            if (!item) return null;
            return (
              <div
                key={id}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border ${
                  status === 'correct'
                    ? 'bg-emerald-500/15 border-emerald-400/70'
                    : 'bg-slate-900/80 border-slate-700/80'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-lg bg-purple-600/30 border border-purple-400/40 text-purple-200 text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-cyan-200 truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-400">{item.detail}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === order.length - 1}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={isWideFocus ? 'lg:col-span-5 space-y-3' : 'space-y-3'}>
        <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3.5 text-xs text-slate-300 space-y-3">
          <p>
            Arrange every stage from first to last using the up/down controls, then validate your runtime pipeline.
          </p>
          <button
            type="button"
            onClick={verify}
            className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-bold text-white shadow-lg shadow-purple-900/30 transition-all"
          >
            Validate Pipeline Order
          </button>
        </div>

        <FeedbackBanner status={status} explanation={mission.explanation} xp={mission.xp} />
      </div>
    </div>
  );
};

/* ---------------- SHARED FEEDBACK BANNER ---------------- */
const FeedbackBanner: React.FC<{
  status: 'idle' | 'wrong' | 'correct';
  explanation: string;
  xp: number;
}> = ({ status, explanation, xp }) => {
  if (status === 'idle') return null;

  if (status === 'wrong') {
    return (
      <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 p-3 flex items-start gap-2.5 text-xs text-rose-200">
        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
        <div>Not quite right — inspect the runtime behavior and try again!</div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-3 space-y-1 text-xs text-emerald-100">
      <div className="flex items-center justify-between font-bold text-emerald-300">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> Mission Cleared!
        </span>
        <span className="flex items-center gap-1 text-amber-300">
          <Sparkles className="w-3.5 h-3.5" /> +{xp} XP
        </span>
      </div>
      <p className="text-slate-200 leading-relaxed">
        <RichText text={explanation} />
      </p>
    </div>
  );
};
