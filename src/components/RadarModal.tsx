import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  Award,
  Radar,
  Shield,
  Star,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { TIER_BOSSES } from '../data/bosses';
import { DISTRICT_MAP } from '../data/districts';
import { RADAR_PILLARS } from '../data/traps';
import { computeDistrictHealth } from '../engine/sm2';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { DistrictId } from '../types/game';

interface RadarModalProps {
  onClose: () => void;
  onFlyToDistrict: (id: DistrictId) => void;
  onOpenBosses: () => void;
}

export const RadarModal: React.FC<RadarModalProps> = ({
  onClose,
  onFlyToDistrict,
  onOpenBosses,
}) => {
  const { state, architectTitle, totalStars, maxStars, effectiveNow } = useGame();

  const pillarScores = useMemo(() => {
    return RADAR_PILLARS.map((pillar) => {
      let sum = 0;
      for (const id of pillar.districts) {
        const def = DISTRICT_MAP[id];
        const prog = state.districts[id];
        if (!def || !prog) continue;

        const simPart = prog.simulatorCompleted ? 25 : 0;
        const missionPart =
          (prog.completedMissionIds.length / Math.max(1, def.missions.length)) * 55;
        const health = computeDistrictHealth(
          id,
          def.recallCards.map((c) => c.id),
          state,
          effectiveNow
        );
        const recallPart =
          prog.masteredAt ? health.freshness * 20 : 0;

        sum += Math.min(100, Math.round(simPart + missionPart + recallPart));
      }
      const score = Math.round(sum / pillar.districts.length);
      return { ...pillar, score };
    });
  }, [state, effectiveNow]);

  const weakest3 = useMemo(
    () => [...pillarScores].sort((a, b) => a.score - b.score).slice(0, 3),
    [pillarScores]
  );

  const avgMastery = Math.round(
    pillarScores.reduce((s, p) => s + p.score, 0) / pillarScores.length
  );

  // SVG Spider Chart geometry
  const cx = 160;
  const cy = 155;
  const maxR = 104;
  const n = pillarScores.length;

  const pointFor = (idx: number, pct: number) => {
    const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r] as const;
  };

  const dataPolygon = pillarScores
    .map((p, idx) => pointFor(idx, Math.max(8, p.score)).join(','))
    .join(' ');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-4xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold tracking-wider uppercase text-amber-200 flex items-center gap-2">
              <Radar className="w-5 h-5 text-cyan-400" />
              .NET Mastery Radar
            </h2>
            <p className="text-xs text-slate-400">
              Live {RADAR_PILLARS.length}-pillar skill telemetry factoring in 3D labs, missions, and SM-2 memory freshness.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Top KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-900/80 border border-amber-500/30 p-3">
              <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> Architect Rank
              </div>
              <div className="font-display text-sm font-bold text-white mt-1 truncate">
                {architectTitle}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400" /> Mastery Stars
              </div>
              <div className="font-mono text-lg font-extrabold text-amber-300 mt-0.5">
                {totalStars} / {maxStars}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-rose-400" /> Bosses Slain
              </div>
              <div className="font-mono text-lg font-extrabold text-rose-300 mt-0.5">
                {(state.defeatedBossTiers || []).length} / {TIER_BOSSES.length}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-emerald-400" /> Overall Score
              </div>
              <div className="font-mono text-lg font-extrabold text-emerald-300 mt-0.5">
                {avgMastery}%
              </div>
            </div>
          </div>

          {/* Radar Chart + Weakest Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            {/* SVG Spider Polygon */}
            <div className="rounded-2xl bg-[#070B18] border border-slate-800/90 p-4 flex items-center justify-center">
              <svg viewBox="0 0 320 310" className="w-full max-w-[320px] h-auto">
                {/* Concentric Octagon Grid Rings */}
                {[25, 50, 75, 100].map((lvl) => (
                  <polygon
                    key={lvl}
                    points={pillarScores
                      .map((_, i) => pointFor(i, lvl).join(','))
                      .join(' ')}
                    fill="none"
                    stroke={lvl === 100 ? '#4C1D95' : '#1E293B'}
                    strokeWidth={lvl === 100 ? 1.5 : 1}
                    strokeDasharray={lvl === 50 ? '3 3' : undefined}
                  />
                ))}

                {/* Radial Axis Spokes */}
                {pillarScores.map((p, i) => {
                  const [x, y] = pointFor(i, 100);
                  const [lx, ly] = pointFor(i, 122);
                  return (
                    <g key={p.id}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={x}
                        y2={y}
                        stroke="#1E293B"
                        strokeWidth={1}
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="fill-slate-300 text-[9px] font-semibold"
                      >
                        {p.shortLabel}
                      </text>
                    </g>
                  );
                })}

                {/* Live Mastery Polygon */}
                <polygon
                  points={dataPolygon}
                  fill="rgba(34, 211, 238, 0.22)"
                  stroke="#22D3EE"
                  strokeWidth={2.2}
                />

                {/* Vertex Dots */}
                {pillarScores.map((p, i) => {
                  const [x, y] = pointFor(i, Math.max(8, p.score));
                  return (
                    <circle
                      key={p.id}
                      cx={x}
                      cy={y}
                      r={4}
                      fill="#F5C556"
                      stroke="#0B091D"
                      strokeWidth={1.5}
                    />
                  );
                })}
              </svg>
            </div>

            {/* Right: Top 3 Focus Recommendations + All Pillars Breakdown */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Target className="w-4 h-4" /> Top 3 Weakest Pillars (Drill Next)
                </div>
                {weakest3.map((p) => {
                  const targetDistrictId = p.districts[0];
                  return (
                    <div
                      key={p.id}
                      className="rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-xs font-bold text-white">
                          <span>{p.label}</span>
                          <span className="font-mono text-amber-300">{p.score}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 mt-1.5 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-cyan-400"
                            style={{ width: `${Math.max(4, p.score)}%` }}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          onClose();
                          onFlyToDistrict(targetDistrictId);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-purple-600/80 hover:bg-purple-500 text-[11px] font-bold text-white flex items-center gap-1 shrink-0"
                      >
                        Warp <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl bg-purple-950/35 border border-purple-500/30 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-purple-200">
                    Ready to Prove Your Tier Mastery?
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Shatter all 3 shields in each Tier Boss Gate to earn Architect Sigils!
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onClose();
                    onOpenBosses();
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-xs font-bold text-white shrink-0"
                >
                  Boss Gates
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
