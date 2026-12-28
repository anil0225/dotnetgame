import React from 'react';
import {
  Briefcase,
  Compass,
  GraduationCap,
  Map,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { sfx } from '../engine/sfx';

interface WelcomeModalProps {
  onStartFresh: () => void;
  onTakePlacement: () => void;
  onStartInterview: () => void;
  onEnableFreeRoam: () => void;
  onClose: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  onStartFresh,
  onTakePlacement,
  onStartInterview,
  onEnableFreeRoam,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-2xl max-h-[92vh] rounded-2xl overflow-hidden border-amber-500/35 flex flex-col">
        <div className="px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Welcome to the .NET Runtime Memory Palace
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-wide">
              Master .NET From Basics to Distributed Cloud
            </h2>
            <p className="text-xs text-slate-300">
              16 interactive 3D districts · Live C# &amp; Cloud simulators · 4 Tier Bosses · SM-2 Spaced Repetition · 100% local &amp; portable snapshots.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* 30-Second Visual Loop */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-900/80 border border-amber-500/35 p-3">
              <div className="text-amber-300 font-bold mb-0.5">1. Learn &amp; Forge Tools</div>
              <p className="text-slate-400 text-[11px]">
                Read bite-sized visual lessons first and forge 16 real .NET Tools (50/50 Prism, GC &amp; Outbox Scanners, +10s Anchor, +25% Span Blade).
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
              <div className="text-cyan-400 font-bold mb-0.5">2. Visualize &amp; Play</div>
              <p className="text-slate-400 text-[11px]">
                Watch C# code animate in 3D, then deploy your earned Tools inside Missions, 3-Shield Tier Bosses, and Crisis Mode.
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
              <div className="text-emerald-400 font-bold mb-0.5">3. Remember Forever</div>
              <p className="text-slate-400 text-[11px]">
                SM-2 spaced repetition tracks memory drift; download a JSON Snapshot anytime to resume on any device.
              </p>
            </div>
          </div>

          {/* Choose Entry Path */}
          <div className="space-y-2">
            <div className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
              Choose Your Starting Path
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  sfx.unlock();
                  onStartFresh();
                }}
                className="text-left p-4 rounded-xl bg-gradient-to-br from-purple-900/50 to-cyan-950/50 border border-cyan-400/50 hover:border-cyan-300 transition-all space-y-1"
              >
                <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <Map className="w-4 h-4 text-cyan-400" /> Starting Fresh (Tier 1)
                </div>
                <p className="text-[11px] text-slate-300">
                  Begin at Type Foundry and light up all 16 districts step-by-step.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onTakePlacement();
                }}
                className="text-left p-4 rounded-xl bg-slate-900/85 hover:bg-purple-950/40 border border-slate-700 hover:border-purple-400 transition-all space-y-1"
              >
                <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-purple-400" /> Experienced .NET Dev
                </div>
                <p className="text-[11px] text-slate-300">
                  Take an 8-question Placement Quiz to unlock Tier 2, 3, or 4 immediately.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onStartInterview();
                }}
                className="text-left p-4 rounded-xl bg-slate-900/85 hover:bg-amber-950/30 border border-slate-700 hover:border-amber-400 transition-all space-y-1"
              >
                <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-amber-400" /> Interview Prep Crucible
                </div>
                <p className="text-[11px] text-slate-300">
                  Jump straight into a Timed Strict .NET Mock Interview round.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onEnableFreeRoam();
                }}
                className="text-left p-4 rounded-xl bg-slate-900/85 hover:bg-emerald-950/30 border border-slate-700 hover:border-emerald-400 transition-all space-y-1"
              >
                <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-emerald-400" /> Open 3D Free-Roam
                </div>
                <p className="text-[11px] text-slate-300">
                  Unlock all 16 floating islands immediately for open visual exploration.
                </p>
              </button>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-800/80">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-400" /> Zero accounts required · 100% browser-local
            </span>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-300 hover:text-white font-semibold"
            >
              Skip Tour →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
