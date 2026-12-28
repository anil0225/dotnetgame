import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  Map,
  RotateCcw,
  Star,
} from 'lucide-react';
import { DISTRICTS, TIER_META } from '../data/districts';
import { computeDistrictHealth } from '../engine/sm2';
import { sfx } from '../engine/sfx';
import { computeDistrictStars, useGame } from '../store/useGameStore';
import { DistrictId, Tier } from '../types/game';

interface OverworldHudProps {
  onSelectDistrict: (id: DistrictId) => void;
}

export const OverworldHud: React.FC<OverworldHudProps> = ({ onSelectDistrict }) => {
  const { state, dispatch, effectiveNow } = useGame();
  const [open, setOpen] = useState(
    () => typeof window === 'undefined' || window.innerWidth >= 768
  );
  const [tierFilter, setTierFilter] = useState<Tier | 'all'>('all');

  const masteredCount = DISTRICTS.filter((d) =>
    Boolean(state.districts[d.id]?.masteredAt)
  ).length;

  const filtered =
    tierFilter === 'all'
      ? DISTRICTS
      : DISTRICTS.filter((d) => d.tier === tierFilter);

  return (
    <div className="fixed bottom-[66px] md:bottom-3 left-3 z-20 w-[calc(100vw-24px)] sm:w-[348px] pointer-events-auto">
      <div className="blueprint-glass rounded-2xl overflow-hidden">
        {/* Header Bar */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-left border-b border-slate-800/70 hover:bg-slate-800/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Map className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="text-xs font-bold text-white">
                .NET Runtime Districts ({masteredCount}/{DISTRICTS.length} Mastered)
              </div>
              <div className="text-[10px] text-slate-400">
                Click any 3D island or pick below · Drag to orbit
              </div>
            </div>
          </div>
          {open ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {open && (
          <div className="p-2.5 space-y-2">
            {/* Tier Filter Pills */}
            <div className="grid grid-cols-5 gap-1">
              {(['all', 1, 2, 3, 4] as const).map((t) => (
                <button
                  key={String(t)}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setTierFilter(t);
                  }}
                  className={`py-1 rounded-lg text-[10px] font-bold transition-all ${
                    tierFilter === t
                      ? 'bg-purple-600/40 border border-purple-400/60 text-white'
                      : 'bg-slate-900/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t === 'all' ? `All (${DISTRICTS.length})` : `T${t}`}
                </button>
              ))}
            </div>

            {/* District List */}
            <div className="max-h-[210px] overflow-y-auto space-y-1 pr-1">
              {filtered.map((d) => {
                const prog = state.districts[d.id];
                const health = computeDistrictHealth(
                  d.id,
                  d.recallCards.map((c) => c.id),
                  state,
                  effectiveNow
                );
                const locked = health.status === 'locked';
                const mastered = Boolean(prog?.masteredAt);
                const drifting =
                  health.status === 'drifting' || health.status === 'fading';

                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onSelectDistrict(d.id)}
                    className={`w-full px-2.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                      locked
                        ? 'bg-slate-950/50 border-slate-800/60 text-slate-500 hover:border-slate-700'
                        : drifting
                          ? 'bg-amber-950/25 border-amber-500/40 text-amber-100 hover:bg-amber-900/30'
                          : 'bg-slate-900/70 border-slate-800 hover:border-cyan-400/60 text-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: locked ? '#475569' : d.accentColor,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {d.order}. {d.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {TIER_META[d.tier].name.split(':')[0]} · {d.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-[10px] font-semibold flex items-center gap-1.5">
                      {!locked && (
                        <span className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: 3 }, (_, si) => (
                            <Star
                              key={si}
                              className={`w-2.5 h-2.5 ${
                                si < computeDistrictStars(state, d.id)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-700'
                              }`}
                            />
                          ))}
                        </span>
                      )}
                      {locked ? (
                        <Lock className="w-3.5 h-3.5 text-slate-600" />
                      ) : drifting ? (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                          {health.dueCount} Due
                        </span>
                      ) : mastered ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <span className="text-cyan-300 font-mono">
                          {prog?.completedMissionIds.length || 0}/{d.missions.length}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Subtle SM-2 Memory Time-Travel Demo Control */}
            <div className="pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-purple-400" />
                Memory Clock:
                <strong className="text-slate-200">
                  {state.settings.simulatedDaysOffset > 0
                    ? `+${state.settings.simulatedDaysOffset}d`
                    : 'Live'}
                </strong>
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    dispatch({ type: 'SIMULATE_DAYS', deltaDays: 3 });
                  }}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold"
                  title="Preview how mastered 3D islands drift after 3 days of SM-2 decay"
                >
                  +3d Drift
                </button>
                {state.settings.simulatedDaysOffset > 0 && (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'RESET_SIMULATED_DAYS' })}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                    title="Reset Memory Clock to Live"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
