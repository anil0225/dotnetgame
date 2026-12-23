import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  Hammer,
  Lightbulb,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { DISTRICT_LESSONS } from '../data/learnAndTools';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { DistrictId } from '../types/game';
import { CodeBlock } from './CodeBlock';
import { RichText } from './RichText';

interface LearnAndEarnViewProps {
  districtId: DistrictId;
  isWideFocus: boolean;
  onProceedToSimulator: () => void;
  onProceedToMissions: () => void;
}

const RARITY_BADGE: Record<string, string> = {
  Common: 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200',
  Rare: 'bg-purple-500/20 border-purple-400/50 text-purple-200',
  Epic: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
  Legendary: 'bg-lime-500/20 border-lime-400/60 text-lime-200',
};

export const LearnAndEarnView: React.FC<LearnAndEarnViewProps> = ({
  districtId,
  isWideFocus,
  onProceedToSimulator,
  onProceedToMissions,
}) => {
  const { state, dispatch } = useGame();
  const lesson = DISTRICT_LESSONS[districtId];
  const alreadyEarned = (state.earnedToolIds || []).includes(districtId);

  // 0..2 = Lesson cards, 3 = Forge Check quiz to earn the Tool!
  const [step, setStep] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checkStatus, setCheckStatus] = useState<'idle' | 'wrong' | 'forged'>(
    alreadyEarned ? 'forged' : 'idle'
  );

  useEffect(() => {
    setStep(0);
    setSelectedOpt(null);
    setCheckStatus((state.earnedToolIds || []).includes(districtId) ? 'forged' : 'idle');
    // Only reset when navigating to a different district (never reset right after forging!)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [districtId]);

  const totalSteps = lesson.cards.length + 1; // 3 cards + 1 Forge Check
  const isForgeStep = step === lesson.cards.length;
  const activeCard = !isForgeStep ? lesson.cards[step] : null;

  const handleForgeAnswer = (idx: number) => {
    setSelectedOpt(idx);
    if (idx === lesson.forgeCheck.correctIndex) {
      setCheckStatus('forged');
      sfx.unlock();
      dispatch({
        type: 'EARN_TOOL',
        districtId,
        xp: 100,
        coins: 50,
      });
    } else {
      setCheckStatus('wrong');
      sfx.error();
    }
  };

  return (
    <div className="space-y-4">
      {/* Tool Reward Preview Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-purple-950/60 via-slate-900/90 to-amber-950/35 border border-amber-500/35 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/15 shadow-lg"
            style={{ backgroundColor: `${lesson.tool.color}28` }}
          >
            <Wrench className="w-5 h-5" style={{ color: lesson.tool.color }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] uppercase tracking-wider font-bold text-amber-300">
                {alreadyEarned ? 'Tool Forged & Equipped' : 'Learn First → Forge Tool'}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                  RARITY_BADGE[lesson.tool.rarity]
                }`}
              >
                {lesson.tool.rarity}
              </span>
            </div>
            <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              {lesson.tool.name} — <span className="text-cyan-300 font-sans text-xs font-semibold">{lesson.tool.perkTitle}</span>
            </div>
            <p className="text-[11px] text-slate-300">
              {lesson.tool.perkDescription}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono shrink-0">
          {alreadyEarned ? (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Owned
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 font-bold flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-400" /> +50 · +100 XP
            </span>
          )}
        </div>
      </div>

      {/* Stepper Progress Pills */}
      <div className="flex items-center gap-1.5">
        {Array.from({ length: totalSteps }, (_, idx) => {
          const isForge = idx === lesson.cards.length;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                sfx.click();
                setStep(idx);
              }}
              className={`flex-1 py-1.5 px-2 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                step === idx
                  ? 'bg-cyan-500/20 border-cyan-400 text-white'
                  : idx < step || alreadyEarned
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
                    : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {isForge ? (
                <>
                  <Hammer className="w-3 h-3 text-amber-300" /> Forge Tool
                </>
              ) : (
                <span>Lesson {idx + 1}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Lesson Card OR Forge Check */}
      {!isForgeStep && activeCard ? (
        <div
          className={`rounded-2xl bg-slate-900/75 border border-slate-800 p-4 sm:p-5 ${
            isWideFocus && activeCard.code
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
              : 'space-y-4'
          }`}
        >
          <div className={isWideFocus && activeCard.code ? 'lg:col-span-6 space-y-3' : 'space-y-3'}>
            {step === 0 && (
              <p className="text-xs text-purple-200 bg-purple-950/35 border border-purple-500/25 rounded-xl px-3 py-2 leading-relaxed">
                <RichText text={lesson.introHook} />
              </p>
            )}
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              <RichText text={activeCard.heading} />
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              <RichText text={activeCard.body} />
            </p>
            <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/35 p-3 text-xs text-emerald-100 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <div>
                <strong className="text-emerald-300">Key Takeaway: </strong>
                <RichText text={activeCard.takeaway} />
              </div>
            </div>
          </div>

          {activeCard.code && (
            <div className={isWideFocus ? 'lg:col-span-6 space-y-2' : 'space-y-2'}>
              <div className="text-[10px] uppercase tracking-wider font-bold text-cyan-400">
                Modern C# Example
              </div>
              <CodeBlock code={activeCard.code} comfortable={isWideFocus} />
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-slate-900/75 border border-amber-500/35 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Hammer className="w-4 h-4" /> Concept Forge Check — Earn {lesson.tool.name}
            </div>
            <span className="text-[11px] text-slate-400">Answer to forge your tool!</span>
          </div>

          <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
            <RichText text={lesson.forgeCheck.question} />
          </p>

          <div className="space-y-2">
            {lesson.forgeCheck.options.map((opt, idx) => {
              const isRight =
                checkStatus === 'forged' && idx === lesson.forgeCheck.correctIndex;
              const isWrong = checkStatus === 'wrong' && idx === selectedOpt;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleForgeAnswer(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-3 ${
                    isRight
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : isWrong
                        ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                        : 'bg-slate-950/75 border-slate-700 hover:border-amber-400/70 text-slate-100'
                  }`}
                >
                  <span className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 font-mono text-xs flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>
                    <RichText text={opt} />
                  </span>
                </button>
              );
            })}
          </div>

          {checkStatus === 'wrong' && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 p-3 text-xs text-rose-200 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Almost! Re-check Lessons 1–3 above and try forging again.</span>
            </div>
          )}

          {checkStatus === 'forged' && (
            <div className="rounded-xl bg-gradient-to-r from-emerald-950/80 to-amber-950/50 border border-emerald-400/60 p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-sm font-extrabold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  {lesson.tool.name} Forged &amp; Added to Your Toolkit!
                </span>
                <span className="text-xs font-mono text-amber-300">
                  Perk Active: {lesson.tool.perkTitle}
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                <RichText text={lesson.forgeCheck.explanation} />
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.step();
                    onProceedToSimulator();
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-bold text-white flex items-center gap-1.5"
                >
                  Watch in 3D Simulator <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onProceedToMissions();
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-cyan-200"
                >
                  Jump to Missions
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setStep((s) => Math.max(0, s - 1));
          }}
          disabled={step === 0}
          className="px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-30 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>

        {!isForgeStep ? (
          <button
            type="button"
            onClick={() => {
              sfx.step();
              setStep((s) => Math.min(totalSteps - 1, s + 1));
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-bold text-white flex items-center gap-1.5 shadow-md"
          >
            {step === lesson.cards.length - 1 ? (
              <>
                Forge {lesson.tool.name} <Hammer className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Next Lesson <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onProceedToSimulator();
            }}
            className="text-xs text-slate-400 hover:text-cyan-300 font-semibold"
          >
            Skip to 3D Simulator →
          </button>
        )}
      </div>
    </div>
  );
};
