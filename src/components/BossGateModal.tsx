import React, { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Flame,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Wrench,
  X,
} from 'lucide-react';
import { TIER_BOSSES, TierBoss } from '../data/bosses';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { CodeBlock } from './CodeBlock';
import { RichText } from './RichText';

interface BossGateModalProps {
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const BossGateModal: React.FC<BossGateModalProps> = ({
  onClose,
  onNotify,
}) => {
  const { state, dispatch } = useGame();
  const [activeBoss, setActiveBoss] = useState<TierBoss | null>(null);
  const [shieldIdx, setShieldIdx] = useState(0);
  const [hp, setHp] = useState(100);
  const [damagePop, setDamagePop] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [victory, setVictory] = useState(false);
  const [eliminatedOpt, setEliminatedOpt] = useState<number | null>(null);
  const [prismUsed, setPrismUsed] = useState(false);
  const [cloakUsed, setCloakUsed] = useState(false);

  const defeatedTiers = state.defeatedBossTiers || [];
  const earnedTools = state.earnedToolIds || [];
  const hasPrism =
    earnedTools.includes('oop-citadel') || earnedTools.includes('grpc-streaming-hub');
  const hasCloak =
    earnedTools.includes('design-patterns') || earnedTools.includes('resilience-bastion');
  const hasSpanBlade = earnedTools.includes('zero-alloc-express');

  const startBoss = (boss: TierBoss) => {
    sfx.unlock();
    setActiveBoss(boss);
    setShieldIdx(0);
    setHp(100);
    setDamagePop(null);
    setFeedback(null);
    setVictory(false);
    setEliminatedOpt(null);
    setPrismUsed(false);
    setCloakUsed(false);
  };

  const handleStrike = (optIdx: number) => {
    if (!activeBoss || feedback) return;
    const stage = activeBoss.shields[shieldIdx];
    const ok = optIdx === stage.correctIndex;

    if (ok) {
      sfx.success();
      const nextHp = shieldIdx === 2 ? 0 : Math.max(0, 100 - (shieldIdx + 1) * 33);
      setHp(nextHp);
      setDamagePop(shieldIdx === 2 ? '-334 ★ CRIT!' : '-333 ★ SHIELD SHATTERED!');
      setFeedback({ ok: true, text: stage.explanation });

      window.setTimeout(() => {
        setDamagePop(null);
        setFeedback(null);
        setEliminatedOpt(null);
        if (shieldIdx === 2) {
          setVictory(true);
          dispatch({
            type: 'DEFEAT_BOSS',
            tier: activeBoss.tier,
            xp: Math.round(activeBoss.xpReward * (hasSpanBlade ? 1.25 : 1)),
          });
          sfx.unlock();
        } else {
          setShieldIdx((s) => s + 1);
        }
      }, 1700);
    } else {
      sfx.error();
      if (hasCloak && !cloakUsed) {
        setCloakUsed(true);
        setDamagePop('DECORATOR CLOAK ABSORBED!');
        setFeedback({
          ok: false,
          text: `Your Decorator Cloak absorbed the counter-strike! Clue: ${stage.explanation.split('.')[0]}.`,
        });
      } else {
        setDamagePop('SHIELD DEFLECTED!');
        setFeedback({
          ok: false,
          text: 'The Boss deflected your strike! Re-examine the .NET runtime behavior and strike again.',
        });
      }
      window.setTimeout(() => {
        setDamagePop(null);
        setFeedback(null);
      }, 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-3xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden border-amber-500/35">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold tracking-wider uppercase text-amber-200 flex items-center gap-2">
              <Swords className="w-5 h-5 text-rose-400" />
              3-Shield Tier Boss Gates
            </h2>
            <p className="text-xs text-slate-400">
              Break all 3 concentric shields — Semantics, Production Edge Cases, and Performance Scale — to claim each Tier Sigil.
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

        <div className="flex-1 overflow-y-auto p-5">
          {!activeBoss ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TIER_BOSSES.map((boss) => {
                const slain = defeatedTiers.includes(boss.tier);
                return (
                  <div
                    key={boss.tier}
                    className={`rounded-2xl p-4 border flex flex-col justify-between space-y-4 transition-all ${
                      slain
                        ? 'bg-emerald-950/25 border-emerald-500/45'
                        : 'bg-slate-900/80 border-slate-800 hover:border-amber-400/60'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-slate-950"
                          style={{ backgroundColor: boss.accentColor }}
                        >
                          Tier {boss.tier} Boss
                        </span>
                        {slain ? (
                          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Slain
                          </span>
                        ) : (
                          <span className="text-xs font-mono text-amber-300">
                            +{boss.xpReward} XP
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-white">
                        {boss.name}
                      </h3>
                      <div className="text-[11px] text-cyan-300 font-medium">
                        {boss.epithet}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        <RichText text={boss.lore} />
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => startBoss(boss)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-lg shadow-rose-950/40"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      {slain ? 'Rematch Boss' : 'Challenge Boss'}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : victory ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center mx-auto">
                <Crown className="w-9 h-9 text-amber-300" />
              </div>
              <div className="text-xs uppercase tracking-widest font-bold text-emerald-400">
                BOSS SLAIN · ALL 3 SHIELDS SHATTERED
              </div>
              <h3 className="font-display text-2xl font-extrabold text-white">
                {activeBoss.name} Defeated!
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                You earned <strong className="text-amber-300">+{activeBoss.xpReward} XP</strong> and forged the Tier {activeBoss.tier} Mastery Sigil!
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onNotify(`${activeBoss.name} defeated! Tier ${activeBoss.tier} Sigil forged.`);
                    setActiveBoss(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-xs font-bold text-white flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" /> Back to Boss Gates
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Boss Health & 3 Concentric Shield Indicators */}
              <div className="rounded-2xl bg-[#070B18] border border-rose-500/35 p-4 space-y-3 relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-rose-400 font-bold">
                      {activeBoss.epithet}
                    </div>
                    <h3 className="font-display text-lg font-extrabold text-white">
                      {activeBoss.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {[0, 1, 2].map((s) => {
                      const broken = s < shieldIdx;
                      const current = s === shieldIdx;
                      return (
                        <div
                          key={s}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 ${
                            broken
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 line-through opacity-70'
                              : current
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200 animate-pulse'
                                : 'bg-slate-900 border-slate-700 text-slate-500'
                          }`}
                        >
                          <Shield className="w-3 h-3" /> S{s + 1}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Boss HP Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-rose-300 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" /> Boss Integrity
                    </span>
                    <span className="text-white font-bold">{hp}% HP</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-600 via-amber-500 to-rose-400 transition-all duration-500"
                      style={{ width: `${hp}%` }}
                    />
                  </div>
                </div>

                {damagePop && (
                  <div className="flex justify-center pt-1">
                    <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-mono text-xs font-black shadow-lg animate-bounce">
                      {damagePop}
                    </span>
                  </div>
                )}
              </div>

              {/* Active Shield Stage */}
              {(() => {
                const stage = activeBoss.shields[shieldIdx];
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-amber-400" />
                        {stage.shieldName}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {hasPrism && (
                          <button
                            type="button"
                            disabled={prismUsed || Boolean(feedback)}
                            onClick={() => {
                              const wrong = stage.options
                                .map((_, i) => i)
                                .filter((i) => i !== stage.correctIndex);
                              if (wrong.length > 0) {
                                sfx.step();
                                setPrismUsed(true);
                                setEliminatedOpt(wrong[0]);
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-purple-600/35 hover:bg-purple-600/55 disabled:opacity-40 border border-purple-400/50 text-[10px] font-bold text-purple-200 flex items-center gap-1"
                          >
                            <Wrench className="w-3 h-3" /> {prismUsed ? 'Prism Used' : 'Vtable Prism 50/50'}
                          </button>
                        )}
                        {hasCloak && (
                          <span className="px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-[10px] font-bold text-amber-200">
                            {cloakUsed ? 'Cloak Spent' : 'Cloak Shield Ready'}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-slate-100 font-medium">
                      <RichText text={stage.prompt} />
                    </p>
                    <CodeBlock code={stage.code} />

                    <div className="space-y-2">
                      {stage.options.map((opt, oi) => {
                        const eliminated = oi === eliminatedOpt;
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={Boolean(feedback) || eliminated}
                            onClick={() => handleStrike(oi)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${
                              eliminated
                                ? 'bg-slate-950/40 border-slate-800 text-slate-600 line-through opacity-45 cursor-not-allowed'
                                : 'bg-slate-900/90 hover:bg-purple-600/30 border-slate-700 hover:border-amber-400 disabled:opacity-60 text-slate-100'
                            }`}
                          >
                            <RichText text={opt} />
                          </button>
                        );
                      })}
                    </div>

                    {feedback && (
                      <div
                        className={`rounded-xl p-3 border text-xs ${
                          feedback.ok
                            ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                            : 'bg-rose-500/20 border-rose-500/50 text-rose-100'
                        }`}
                      >
                        <RichText text={feedback.text} />
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
