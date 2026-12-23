import React, { useEffect } from 'react';
import { AlertOctagon, Flame, ShieldAlert, Sparkles, Timer, Trophy, X } from 'lucide-react';
import { DISTRICT_MAP } from '../data/districts';
import { CrisisIncident } from '../data/crisisIncidents';
import { RichText } from './RichText';

interface CrisisHudProps {
  incident: CrisisIncident;
  timeLeft: number;
  score: number;
  combo: number;
  resolvedCount: number;
  activeToolBadges?: string[];
  feedback: { ok: boolean; note: string } | null;
  finished: boolean;
  onAnswer: (isCorrect: boolean) => void;
  onRestart: () => void;
  onExit: () => void;
}

export const CrisisHud: React.FC<CrisisHudProps> = ({
  incident,
  timeLeft,
  score,
  combo,
  resolvedCount,
  activeToolBadges = [],
  feedback,
  finished,
  onAnswer,
  onRestart,
  onExit,
}) => {
  const district = DISTRICT_MAP[incident.districtId];

  // Keyboard hotkeys 1..3 for rapid hotfix deployment
  useEffect(() => {
    if (finished || feedback) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const num = Number(e.key);
      if (num >= 1 && num <= incident.options.length) {
        onAnswer(incident.options[num - 1].isCorrect);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, feedback, incident, onAnswer]);

  return (
    <>
      {/* Top Compact Scoreboard Strip */}
      <div className="fixed top-[60px] left-1/2 -translate-x-1/2 z-30 pointer-events-auto max-w-[95vw]">
        <div className="blueprint-glass rounded-2xl px-3.5 py-1.5 border-rose-500/45 flex items-center gap-3 sm:gap-4 text-xs shadow-2xl shadow-rose-950/50">
          <div className="flex items-center gap-1.5 font-extrabold text-rose-400">
            <AlertOctagon className="w-4 h-4" />
            <span className="hidden sm:inline">CRISIS DEFENSE</span>
            <span className="sm:hidden">CRISIS</span>
          </div>
          <div className="flex items-center gap-1 font-mono font-bold text-white">
            <Timer className="w-3.5 h-3.5 text-cyan-400" />
            <span className={timeLeft <= 10 ? 'text-rose-400' : ''}>
              {timeLeft}s
            </span>
          </div>
          <div className="flex items-center gap-1 font-mono font-bold text-amber-300">
            <Trophy className="w-3.5 h-3.5" /> {score}
          </div>
          {combo > 1 && (
            <div className="px-2 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/60 text-amber-200 font-black flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" /> x{combo}
            </div>
          )}
          <button
            type="button"
            onClick={onExit}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            title="Exit Crisis Mode"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tactical 45/55 Incident Response Panel (zero mobile nav overlap!) */}
      <aside className="fixed z-30 blueprint-glass border-rose-500/40 bottom-3 left-3 right-3 max-h-[68vh] overflow-y-auto lg:left-auto lg:top-[112px] lg:right-3 lg:bottom-3 lg:max-h-none lg:w-[min(52vw,620px)] rounded-2xl p-4 sm:p-5 space-y-4 pointer-events-auto shadow-2xl">
        {finished ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center mx-auto">
              <Trophy className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400">
                Production Shift Complete!
              </div>
              <h3 className="font-display text-2xl font-black text-white mt-1">
                {score} Points
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-md mx-auto">
                You resolved <strong className="text-emerald-300">{resolvedCount}</strong> live .NET production outages across the 3D Runtime World and earned <strong className="text-amber-300">+{Math.round(score / 4)} XP</strong>!
              </p>
            </div>
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={onRestart}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-xs font-bold text-white flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Play Again
              </button>
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                Return to World
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded bg-rose-500/25 border border-rose-500/60 text-rose-200 text-[10px] font-black tracking-wider flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" /> {incident.severity}
              </span>
              <span className="text-xs font-bold text-cyan-300">
                District: {district.order}. {district.name}
              </span>
            </div>

            {activeToolBadges.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeToolBadges.map((b) => (
                  <span
                    key={b}
                    className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/45 text-[10px] font-bold text-amber-200"
                  >
                    ⚡ {b}
                  </span>
                ))}
              </div>
            )}

            <div>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
                {incident.alertTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                <RichText text={incident.telemetry} />
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-slate-400">
                <span>Deploy Hotfix Immediately</span>
                <span className="hidden lg:inline font-mono text-slate-500">
                  Press keys 1–{incident.options.length}
                </span>
              </div>
              {incident.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => onAnswer(opt.isCorrect)}
                  className="w-full text-left px-3.5 py-3 rounded-xl bg-slate-900/90 hover:bg-purple-600/30 border border-slate-700 hover:border-cyan-400 disabled:opacity-60 text-xs sm:text-sm text-slate-100 transition-all flex items-center gap-3"
                >
                  <span className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-600 font-mono text-[11px] font-bold text-amber-300 flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>
                    <RichText text={opt.label} />
                  </span>
                </button>
              ))}
            </div>

            {feedback && (
              <div
                className={`rounded-xl p-3.5 border text-xs sm:text-sm font-medium ${
                  feedback.ok
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                    : 'bg-rose-500/20 border-rose-500/60 text-rose-100'
                }`}
              >
                <strong className={feedback.ok ? 'text-emerald-300' : 'text-rose-300'}>
                  {feedback.ok ? 'Incident Patched! ' : 'Wrong Patch (-5s)! '}
                </strong>
                <RichText text={feedback.note} />
              </div>
            )}
          </>
        )}
      </aside>
    </>
  );
};
