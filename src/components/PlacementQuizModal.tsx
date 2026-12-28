import React, { useState } from 'react';
import { CheckCircle2, GraduationCap, Sparkles, X } from 'lucide-react';
import { PLACEMENT_QUESTIONS, TIER_META } from '../data/districts';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { Tier } from '../types/game';
import { RichText } from './RichText';

interface PlacementQuizModalProps {
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const PlacementQuizModal: React.FC<PlacementQuizModalProps> = ({
  onClose,
  onNotify,
}) => {
  const { dispatch } = useGame();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finishedTier, setFinishedTier] = useState<Tier | null>(null);

  const q = PLACEMENT_QUESTIONS[idx];

  const handleChoose = (optionIdx: number) => {
    sfx.click();
    const next = [...answers, optionIdx];
    setAnswers(next);

    if (idx + 1 < PLACEMENT_QUESTIONS.length) {
      setIdx(idx + 1);
      return;
    }

    // Score by tier
    const score = PLACEMENT_QUESTIONS.reduce(
      (sum, item, i) => sum + (next[i] === item.correctIndex ? 1 : 0),
      0
    );
    const placedTier: Tier = score >= 7 ? 4 : score >= 5 ? 3 : score >= 3 ? 2 : 1;
    setFinishedTier(placedTier);
    dispatch({ type: 'APPLY_PLACEMENT', tier: placedTier });
    sfx.unlock();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-xl rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-cyan-400" />
              .NET Skill Placement Diagnostic
            </h2>
            <p className="text-xs text-slate-400">
              {PLACEMENT_QUESTIONS.length} quick questions to place you at Tier 1–4 and unlock districts matching your experience.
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

        <div className="p-5 space-y-4">
          {finishedTier ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-cyan-400 font-bold">
                  Placement Complete
                </div>
                <h3 className="text-xl font-extrabold text-white mt-1">
                  Unlocked Through {TIER_META[finishedTier].name}
                </h3>
                <p className="text-xs text-slate-300 mt-1.5 max-w-md mx-auto">
                  You scored{' '}
                  <strong>
                    {
                      PLACEMENT_QUESTIONS.filter(
                        (item, i) => answers[i] === item.correctIndex
                      ).length
                    }
                    /{PLACEMENT_QUESTIONS.length}
                  </strong>
                  . All Tier {finishedTier === 1 ? '1' : `1–${finishedTier}`} districts are now open on your 3D map (and you can revisit earlier foundations anytime).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNotify(`Placed at ${TIER_META[finishedTier].name}!`);
                  onClose();
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-xs font-bold text-white inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> Enter the 3D World
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-purple-300">
                  {TIER_META[q.tier].name}
                </span>
                <span>
                  Question {idx + 1} / {PLACEMENT_QUESTIONS.length}
                </span>
              </div>

              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all"
                  style={{ width: `${((idx + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
                />
              </div>

              <p className="text-sm font-bold text-white leading-relaxed">
                <RichText text={q.prompt} />
              </p>

              <div className="space-y-2">
                {q.options.map((opt, oi) => (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => handleChoose(oi)}
                    className="w-full text-left px-4 py-3 rounded-xl bg-slate-900/80 hover:bg-purple-600/25 border border-slate-700/80 hover:border-cyan-400/70 text-xs sm:text-sm text-slate-100 transition-all"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
