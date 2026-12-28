import React, { useState } from 'react';
import {
  AlertOctagon,
  BookOpen,
  Brain,
  Briefcase,
  Compass,
  Download,
  ExternalLink,
  Flame,
  HelpCircle,
  Radar,
  Star,
  Swords,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import { ALL_ARCHITECT_TOOLS } from '../data/learnAndTools';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';

interface TopBarProps {
  totalDueCount: number;
  crisisActive: boolean;
  isPracticing?: boolean;
  onToggleCrisis: () => void;
  onOpenToolkit: () => void;
  onOpenBosses: () => void;
  onOpenInterview: () => void;
  onOpenRadar: () => void;
  onOpenRecall: () => void;
  onOpenSnapshot: () => void;
  onOpenCodex: () => void;
  onOpenGuide: () => void;
  onGoOverworld: () => void;
}

/**
 * Compact, zero-overflow sticky TopBar tuned for 1280px–1440px+ laptops and clean mobile collapse.
 */
export const TopBar: React.FC<TopBarProps> = ({
  totalDueCount,
  crisisActive,
  isPracticing = false,
  onToggleCrisis,
  onOpenToolkit,
  onOpenBosses,
  onOpenInterview,
  onOpenRadar,
  onOpenRecall,
  onOpenSnapshot,
  onOpenCodex,
  onOpenGuide,
  onGoOverworld,
}) => {
  const { state, dispatch, level, architectTitle, totalStars, maxStars } = useGame();
  const [ecoOpen, setEcoOpen] = useState(false);

  return (
    <header className="fixed top-2 left-2 right-2 z-30 pointer-events-none flex items-center justify-between gap-1.5">
      {/* Left: Brand + Architect Rank + Stats */}
      <div className="pointer-events-auto blueprint-glass rounded-2xl px-2.5 py-1.5 flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onGoOverworld();
          }}
          className="flex items-center gap-2 text-left group shrink-0"
          title="Return to 3D Overworld"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-amber-500 flex items-center justify-center font-black text-[11px] text-white shadow-md shadow-purple-900/50 group-hover:scale-105 transition-transform">
            .NET
          </div>
          <div className="hidden sm:block">
            <div className="font-display text-xs font-extrabold tracking-wider text-amber-100 leading-tight">
              DOTNET<span className="text-cyan-400">QUEST</span>
            </div>
            <div className="text-[9px] uppercase tracking-wider text-slate-400 leading-tight">
              {architectTitle}
            </div>
          </div>
        </button>

        {/* Compact Telemetry Strip (Stars, XP, Streak) */}
        <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-slate-700/70 text-[11px] font-mono">
          <span className="text-purple-300 font-bold" title={`Level ${level}`}>
            Lv.{level}
          </span>
          <span className="text-cyan-300 font-semibold">{state.xp} XP</span>
          <span className="text-amber-300 flex items-center gap-0.5" title="Mastery Stars">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {totalStars}/{maxStars}
          </span>
          <span className="text-orange-300 flex items-center gap-0.5" title="Daily Streak">
            <Flame className="w-3 h-3" />
            {state.streakDays}d
          </span>
        </div>

        {/* tallap.com Ecosystem Switcher */}
        <div className="relative hidden md:block pl-2 border-l border-slate-700/70">
          <button
            type="button"
            onClick={() => setEcoOpen((v) => !v)}
            className="text-[10px] font-semibold text-slate-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
            title="More interactive learning games on tallap.com"
          >
            tallap.com
            <ExternalLink className="w-2.5 h-2.5" />
          </button>
          {ecoOpen && (
            <div
              onMouseLeave={() => setEcoOpen(false)}
              className="absolute left-0 top-7 w-48 rounded-xl blueprint-glass p-1.5 space-y-1 shadow-2xl z-50"
            >
              <a
                href="https://tallap.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-slate-800/80 text-[11px] text-slate-200"
              >
                <span>tallap.com Hub</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href="https://leetgame.tallap.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-slate-800/80 text-[11px] text-cyan-300 font-semibold"
              >
                <span>LEETGAME (DSA RPG)</span>
                <ExternalLink className="w-3 h-3 text-cyan-400" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Right: Primary Modes & Utilities (Fits cleanly at 1280px+ with zero overflow) */}
      <div className="pointer-events-auto blueprint-glass rounded-2xl px-1.5 py-1.5 flex items-center gap-1 shrink-0">
        {/* Desktop Pillar Tabs (Moved to MobileBottomNav on <768px) */}
        <div className="hidden md:flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenToolkit();
            }}
            className="px-2 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-[11px] font-bold text-amber-200 flex items-center gap-1"
            title={`Architect’s Toolkit — Learn & Forge ${ALL_ARCHITECT_TOOLS.length} .NET Tools`}
          >
            <Wrench className="w-3.5 h-3.5 text-amber-400" />
            <span>Tools {(state.earnedToolIds || []).length}/{ALL_ARCHITECT_TOOLS.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onToggleCrisis();
            }}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border transition-all ${
              crisisActive
                ? 'bg-rose-600 border-rose-400 text-white'
                : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/40 text-rose-200'
            }`}
            title="60s 3D Production Crisis Defense"
          >
            <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
            <span>Crisis</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenBosses();
            }}
            className="px-2 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-bold text-amber-200 flex items-center gap-1"
            title="3-Shield Tier Boss Gates"
          >
            <Swords className="w-3.5 h-3.5 text-amber-400" />
            <span>Bosses</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenInterview();
            }}
            className="px-2 py-1.5 rounded-xl bg-slate-800/75 hover:bg-slate-700/80 text-[11px] font-semibold text-slate-200 flex items-center gap-1"
            title="Timed Strict .NET Mock Interview"
          >
            <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
            <span>Mock</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenRadar();
            }}
            className="px-2 py-1.5 rounded-xl bg-slate-800/75 hover:bg-slate-700/80 text-[11px] font-semibold text-slate-200 flex items-center gap-1"
            title="10-Pillar .NET Mastery Radar"
          >
            <Radar className="w-3.5 h-3.5 text-purple-400" />
            <span>Radar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenCodex();
            }}
            className="px-2 py-1.5 rounded-xl bg-slate-800/75 hover:bg-slate-700/80 text-[11px] font-semibold text-slate-200 flex items-center gap-1"
            title="Visual Codex & 24 Trap vs. Safe Idioms"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>Codex</span>
          </button>
        </div>

        {/* Recall Due Pill */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onOpenRecall();
          }}
          className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition-all ${
            totalDueCount > 0
              ? `bg-amber-500/25 border border-amber-400/60 text-amber-200 ${isPracticing ? '' : 'animate-pulse'}`
              : 'bg-slate-800/75 hover:bg-slate-700/80 text-slate-200'
          }`}
          title="SM-2 Active Recall Mission"
        >
          <Brain className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden lg:inline">Recall</span>
          {totalDueCount > 0 && (
            <span className="px-1.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
              {totalDueCount}
            </span>
          )}
        </button>

        {/* Free-Roam Toggle */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            dispatch({ type: 'TOGGLE_FREE_ROAM' });
          }}
          className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 border transition-all ${
            state.settings.freeRoam
              ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
              : 'bg-slate-800/75 border-transparent hover:bg-slate-700/80 text-slate-300'
          }`}
          title="Toggle Free-Roam Mode (unlock all 16 districts)"
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="hidden 2xl:inline">
            {state.settings.freeRoam ? 'Free-Roam' : 'Guided'}
          </span>
        </button>

        {/* Save / Load Portable Snapshot */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onOpenSnapshot();
          }}
          className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-[11px] font-bold text-white flex items-center gap-1 shadow-md shadow-purple-900/40"
          title="Save / Load Portable Cross-Device Snapshot"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Save</span>
        </button>

        {/* Guide, Audio, Low-FX */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onOpenGuide();
          }}
          className="p-1.5 rounded-xl bg-slate-800/75 hover:bg-slate-700 text-amber-300"
          title="How to Play & Path Selector"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_SOUND' })}
          className="p-1.5 rounded-xl bg-slate-800/75 hover:bg-slate-700 text-slate-300"
          title={state.settings.soundEnabled ? 'Mute SFX' : 'Enable SFX'}
        >
          {state.settings.soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-slate-500" />
          )}
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_LOW_GRAPHICS' })}
          className={`p-1.5 rounded-xl border transition-all ${
            state.settings.lowGraphics
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
              : 'bg-slate-800/75 border-transparent text-slate-400 hover:text-slate-200'
          }`}
          title="3D Quality: Toggle ULTRA / LITE mode"
        >
          <Zap className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
