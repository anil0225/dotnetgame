import React from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Lock,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { DISTRICT_MAP } from '../data/districts';
import { ALL_ARCHITECT_TOOLS } from '../data/learnAndTools';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { DistrictId } from '../types/game';

interface ToolkitModalProps {
  onClose: () => void;
  onWarpAndLearn: (id: DistrictId) => void;
}

const RARITY_STYLE: Record<string, string> = {
  Common: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200',
  Rare: 'bg-purple-500/15 border-purple-400/50 text-purple-200',
  Epic: 'bg-amber-500/15 border-amber-400/50 text-amber-200',
  Legendary: 'bg-lime-500/15 border-lime-400/60 text-lime-200',
};

export const ToolkitModal: React.FC<ToolkitModalProps> = ({
  onClose,
  onWarpAndLearn,
}) => {
  const { state } = useGame();
  const earned = new Set(state.earnedToolIds || []);
  const coins = state.forgeCoins || 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-4xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden border-amber-500/35">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold tracking-wider uppercase text-amber-200 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-400" />
              Architect’s Toolkit ({earned.size} / {ALL_ARCHITECT_TOOLS.length} Forged)
            </h2>
            <p className="text-xs text-slate-400">
              Complete each district’s <strong className="text-cyan-300">Learn &amp; Earn</strong> lesson to forge permanent .NET tools that power up Missions, Boss Gates, and Crisis Mode!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/45 text-xs font-mono font-bold text-amber-200 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-400" /> {coins} Bits
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Grid of 12 Collectible Tools */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ALL_ARCHITECT_TOOLS.map((tool) => {
            const owned = earned.has(tool.districtId);
            const district = DISTRICT_MAP[tool.districtId];
            return (
              <div
                key={tool.districtId}
                className={`rounded-2xl p-4 border flex flex-col justify-between space-y-3 transition-all ${
                  owned
                    ? 'bg-gradient-to-b from-slate-900/95 to-emerald-950/20 border-emerald-400/45'
                    : 'bg-slate-900/60 border-slate-800 hover:border-purple-400/50'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                        RARITY_STYLE[tool.rarity]
                      }`}
                    >
                      {tool.rarity}
                    </span>
                    {owned ? (
                      <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Equipped
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Unforged
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-white/10"
                      style={{
                        backgroundColor: owned ? `${tool.color}28` : '#1E293B',
                      }}
                    >
                      <Wrench
                        className="w-4 h-4"
                        style={{ color: owned ? tool.color : '#64748B' }}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-white truncate">
                        {tool.name}
                      </h3>
                      <div className="text-[10px] text-slate-400 truncate">
                        {district.order}. {district.name}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-2.5 space-y-0.5">
                    <div className="text-[11px] font-bold text-cyan-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-300" /> {tool.perkTitle}
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {tool.perkDescription}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onClose();
                    onWarpAndLearn(tool.districtId);
                  }}
                  className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    owned
                      ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-200'
                      : 'bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white'
                  }`}
                >
                  {owned ? 'Review Lesson' : 'Learn & Forge Tool'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
