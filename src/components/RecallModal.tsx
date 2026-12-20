import React, { useMemo, useState } from 'react';
import { Brain, CheckCircle2, Eye, Sparkles, X } from 'lucide-react';
import { ALL_RECALL_CARDS, DISTRICT_MAP } from '../data/districts';
import {
  applySm2Review,
  createInitialCardState,
  formatInterval,
  ReviewQuality,
} from '../engine/sm2';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { DistrictId, RecallCard } from '../types/game';
import { RichText } from './RichText';

interface RecallModalProps {
  filterDistrictId: DistrictId | null;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const RecallModal: React.FC<RecallModalProps> = ({
  filterDistrictId,
  onClose,
  onNotify,
}) => {
  const { state, dispatch, effectiveNow } = useGame();
  const [revealed, setRevealed] = useState(false);
  const [index, setIndex] = useState(0);
  const [reviewedCount, setReviewedCount] = useState(0);

  const deck = useMemo<RecallCard[]>(() => {
    if (filterDistrictId) {
      return DISTRICT_MAP[filterDistrictId]?.recallCards || [];
    }
    // Gather all due cards from unlocked/mastered districts first; fallback to unlocked cards for practice
    const due: RecallCard[] = [];
    const unlockedPractice: RecallCard[] = [];

    for (const card of ALL_RECALL_CARDS) {
      const prog = state.districts[card.districtId];
      const accessible = prog?.unlocked || state.settings.freeRoam;
      if (!accessible) continue;

      const rev = state.reviews[card.id];
      const isDue = rev ? effectiveNow >= rev.nextReviewAt : Boolean(prog?.masteredAt);
      if (isDue) due.push(card);
      else unlockedPractice.push(card);
    }

    return due.length > 0 ? due : unlockedPractice.slice(0, 6);
  }, [filterDistrictId, state.districts, state.reviews, state.settings.freeRoam, effectiveNow]);

  const currentCard = deck[index];

  const handleRate = (quality: ReviewQuality) => {
    if (!currentCard) return;
    dispatch({ type: 'REVIEW_CARD', cardId: currentCard.id, quality });
    if (quality >= 4) sfx.success();
    else sfx.step();

    setReviewedCount((c) => c + 1);
    setRevealed(false);

    if (index + 1 >= deck.length) {
      onNotify(`Recall Mission complete! Restored ${reviewedCount + 1} memory anchor(s).`);
      onClose();
    } else {
      setIndex((i) => i + 1);
    }
  };

  const previewInterval = (quality: ReviewQuality): string => {
    if (!currentCard) return '';
    const prev =
      state.reviews[currentCard.id] ||
      createInitialCardState(currentCard.id, currentCard.districtId, effectiveNow);
    const next = applySm2Review(prev, quality, effectiveNow);
    return formatInterval(next.intervalDays);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-xl rounded-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-amber-400" />
              {filterDistrictId
                ? `${DISTRICT_MAP[filterDistrictId].name} — Recall Mission`
                : 'Living Memory Palace — SM-2 Recall'}
            </h2>
            <p className="text-xs text-slate-400">
              Active recall strengthens long-term .NET mastery and restores drifting 3D districts.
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

        {/* Body */}
        <div className="p-5 space-y-4">
          {!currentCard ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <div className="text-sm font-bold text-white">
                All Memory Anchors Are Fresh!
              </div>
              <p className="text-xs text-slate-400">
                Master more districts or jump into any district’s Codex tab to run targeted recall practice.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-purple-600 text-xs font-bold text-white"
              >
                Back to 3D World
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-cyan-300">
                  {DISTRICT_MAP[currentCard.districtId].name}
                </span>
                <span>
                  Card {index + 1} / {deck.length}
                </span>
              </div>

              <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4 min-h-[190px] flex flex-col justify-between">
                <div className="text-sm sm:text-base font-bold text-white leading-relaxed">
                  <RichText text={currentCard.question} />
                </div>

                {!revealed ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setRevealed(true);
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-bold text-white flex items-center justify-center gap-2"
                  >
                    <Eye className="w-4 h-4" /> Reveal Answer &amp; Memory Hook
                  </button>
                ) : (
                  <div className="space-y-3 pt-2 border-t border-slate-800">
                    <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                      <RichText text={currentCard.answer} />
                    </p>
                    <div className="rounded-xl bg-purple-950/50 border border-purple-500/35 p-3 text-xs text-purple-200 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      <span>
                        <strong>Visual Hook:</strong> <RichText text={currentCard.memoryHook} />
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {revealed && (
                <div className="space-y-2">
                  <div className="text-[11px] text-center text-slate-400">
                    How effortlessly did you recall this? (SM-2 schedules your next review)
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { q: 1 as ReviewQuality, label: 'Again', cls: 'bg-rose-500/20 border-rose-500/50 text-rose-200 hover:bg-rose-500/30' },
                      { q: 3 as ReviewQuality, label: 'Hard', cls: 'bg-amber-500/20 border-amber-500/50 text-amber-200 hover:bg-amber-500/30' },
                      { q: 4 as ReviewQuality, label: 'Good', cls: 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200 hover:bg-cyan-500/30' },
                      { q: 5 as ReviewQuality, label: 'Easy', cls: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 hover:bg-emerald-500/30' },
                    ].map((btn) => (
                      <button
                        key={btn.q}
                        type="button"
                        onClick={() => handleRate(btn.q)}
                        className={`py-2.5 px-2 rounded-xl border text-center transition-all ${btn.cls}`}
                      >
                        <div className="text-xs font-bold">{btn.label}</div>
                        <div className="text-[10px] opacity-80 mt-0.5">
                          {previewInterval(btn.q)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
