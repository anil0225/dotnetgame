import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Target,
} from 'lucide-react';
import { DISTRICTS, TIER_META } from '../data/districts';
import { computeDistrictHealth } from '../engine/sm2';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { DistrictDefinition, DistrictId } from '../types/game';
import { CodeBlock } from './CodeBlock';
import { MissionRunner } from './MissionRunner';
import { RichText } from './RichText';

interface DistrictWorkspaceProps {
  district: DistrictDefinition;
  stepIndex: number;
  onChangeStep: (idx: number) => void;
  onClose: () => void;
  onNavigateDistrict: (id: DistrictId) => void;
  onOpenRecallForDistrict: (id: DistrictId) => void;
}

type Tab = 'visualize' | 'missions' | 'codex';

export const DistrictWorkspace: React.FC<DistrictWorkspaceProps> = ({
  district,
  stepIndex,
  onChangeStep,
  onClose,
  onNavigateDistrict,
  onOpenRecallForDistrict,
}) => {
  const { state, dispatch, effectiveNow } = useGame();
  const [tab, setTab] = useState<Tab>('visualize');
  const [missionIdx, setMissionIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [mobileCollapsed, setMobileCollapsed] = useState(false);

  const progress = state.districts[district.id];
  const health = computeDistrictHealth(
    district.id,
    district.recallCards.map((c) => c.id),
    state,
    effectiveNow
  );

  // Reset mission index & autoplay when switching district
  useEffect(() => {
    setMissionIdx(0);
    setAutoPlay(false);
    setTab('visualize');
  }, [district.id]);

  // Auto-play timer for 3D step-through
  useEffect(() => {
    if (!autoPlay || tab !== 'visualize') return;
    const timer = window.setInterval(() => {
      const next = (stepIndex + 1) % district.simulatorSteps.length;
      onChangeStep(next);
      sfx.step();
    }, 3400);
    return () => window.clearInterval(timer);
  }, [autoPlay, tab, stepIndex, district.simulatorSteps.length, onChangeStep]);

  // Award simulator completion XP when reaching last step
  useEffect(() => {
    if (
      stepIndex === district.simulatorSteps.length - 1 &&
      !progress?.simulatorCompleted
    ) {
      dispatch({ type: 'COMPLETE_SIMULATOR', districtId: district.id });
    }
  }, [stepIndex, district.simulatorSteps.length, district.id, progress?.simulatorCompleted, dispatch]);

  const currentStep =
    district.simulatorSteps[stepIndex] || district.simulatorSteps[0];
  const activeMission = district.missions[missionIdx] || district.missions[0];
  const completedCount = progress?.completedMissionIds.length || 0;
  const allMastered = completedCount >= district.missions.length;

  // Next district in progression
  const nextDistrict = DISTRICTS.find((d) => d.order === district.order + 1);
  const nextUnlocked =
    nextDistrict &&
    (state.settings.freeRoam || state.districts[nextDistrict.id]?.unlocked);

  const toneStyle: Record<string, string> = {
    cyan: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200',
    purple: 'border-purple-500/40 bg-purple-500/10 text-purple-200',
    emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
    amber: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
    rose: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
  };

  return (
    <aside
      className={`fixed z-20 blueprint-glass flex flex-col transition-all duration-300
        bottom-0 left-0 right-0 rounded-t-2xl
        lg:top-[68px] lg:right-3 lg:bottom-3 lg:left-auto lg:w-[490px] lg:rounded-2xl
        ${mobileCollapsed ? 'h-[62px] lg:h-auto' : 'h-[62vh] sm:h-[58vh] lg:h-auto'}`}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 shrink-0"
            title="Return to 3D Overworld"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: district.accentColor }}
              />
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                {district.order}. {district.name}
              </h2>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {TIER_META[district.tier].name} · {district.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {health.dueCount > 0 && (
            <button
              type="button"
              onClick={() => onOpenRecallForDistrict(district.id)}
              className="px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-semibold hover:bg-amber-500/30"
            >
              Restore ({health.dueCount})
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileCollapsed((v) => !v)}
            className="lg:hidden p-1.5 rounded-lg bg-slate-800 text-slate-300"
            aria-label="Toggle workspace height"
          >
            {mobileCollapsed ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      {!mobileCollapsed && (
        <>
          <div className="grid grid-cols-3 gap-1 p-2 border-b border-slate-800/70 bg-slate-950/40 shrink-0">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setTab('visualize');
              }}
              className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                tab === 'visualize'
                  ? 'bg-purple-600/30 border border-purple-400/50 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              3D Simulator
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setTab('missions');
              }}
              className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                tab === 'missions'
                  ? 'bg-purple-600/30 border border-purple-400/50 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Target className="w-3.5 h-3.5 text-amber-400" />
              Missions ({completedCount}/{district.missions.length})
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setTab('codex');
              }}
              className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                tab === 'codex'
                  ? 'bg-purple-600/30 border border-purple-400/50 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              Codex &amp; Recall
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {tab === 'visualize' && (
              <>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <RichText text={district.summary} />
                </p>

                {/* Step Controller */}
                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold">
                        Step {stepIndex + 1} of {district.simulatorSteps.length}
                      </div>
                      <div className="text-sm font-bold text-white">
                        {currentStep.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAutoPlay(false);
                          sfx.step();
                          onChangeStep(Math.max(0, stepIndex - 1));
                        }}
                        disabled={stepIndex === 0}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200"
                        title="Previous Step"
                      >
                        <SkipBack className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setAutoPlay((p) => !p);
                        }}
                        className={`p-1.5 rounded-lg border text-white ${
                          autoPlay
                            ? 'bg-cyan-600 border-cyan-400'
                            : 'bg-purple-600/80 hover:bg-purple-500 border-purple-400/60'
                        }`}
                        title={autoPlay ? 'Pause' : 'Auto-Play 3D Simulation'}
                      >
                        {autoPlay ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAutoPlay(false);
                          sfx.step();
                          onChangeStep(
                            Math.min(district.simulatorSteps.length - 1, stepIndex + 1)
                          );
                        }}
                        disabled={stepIndex === district.simulatorSteps.length - 1}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200"
                        title="Next Step"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Step Progress Pills */}
                  <div className="flex gap-1.5">
                    {district.simulatorSteps.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setAutoPlay(false);
                          sfx.step();
                          onChangeStep(idx);
                        }}
                        className={`h-1.5 flex-1 rounded-full transition-all ${
                          idx === stepIndex
                            ? 'bg-cyan-400'
                            : idx < stepIndex
                              ? 'bg-purple-500/80'
                              : 'bg-slate-700'
                        }`}
                        aria-label={`Jump to step ${idx + 1}`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed">
                    <RichText text={currentStep.narrative} />
                  </p>

                  {/* Live Runtime / Memory Inspector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentStep.memoryInspector.map((item, idx) => (
                      <div
                        key={idx}
                        className={`px-2.5 py-2 rounded-lg border text-[11px] ${
                          toneStyle[item.tone || 'cyan']
                        }`}
                      >
                        <div className="text-[10px] opacity-75 uppercase tracking-wider">
                          {item.label}
                        </div>
                        <div className="font-mono font-semibold mt-0.5">
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Highlighted Live C# Snippet */}
                <CodeBlock
                  code={district.simulatorCode}
                  activeLines={currentStep.activeLines}
                />

                {/* Memory Palace Spatial Anchor */}
                <div className="rounded-xl bg-purple-950/35 border border-purple-500/30 p-3 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5" /> Memory Palace Visual Anchor
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    <RichText text={district.memoryPalaceAnchor} />
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setTab('missions');
                  }}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-950/50"
                >
                  Start Hands-On Missions <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}

            {tab === 'missions' && (
              <>
                {/* Mission Selector Pills */}
                <div className="flex items-center gap-2">
                  {district.missions.map((m, idx) => {
                    const done = progress?.completedMissionIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setMissionIdx(idx);
                        }}
                        className={`flex-1 py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          idx === missionIdx
                            ? 'bg-cyan-500/20 border-cyan-400 text-white'
                            : done
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                              : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <span>#{idx + 1}</span>
                        )}
                        <span className="truncate capitalize">
                          {m.kind.replace('-', ' ')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">
                      {activeMission.title}
                    </h3>
                    <span className="text-[11px] font-mono text-amber-300">
                      +{activeMission.xp} XP
                    </span>
                  </div>
                  <MissionRunner
                    mission={activeMission}
                    isCompleted={Boolean(
                      progress?.completedMissionIds.includes(activeMission.id)
                    )}
                    onComplete={(xp) => {
                      dispatch({
                        type: 'COMPLETE_MISSION',
                        districtId: district.id,
                        missionId: activeMission.id,
                        xp,
                      });
                    }}
                  />
                </div>

                {/* Next Mission or Next District CTA */}
                <div className="flex items-center justify-between gap-2">
                  {missionIdx < district.missions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setMissionIdx((i) => i + 1);
                      }}
                      className="ml-auto px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-cyan-200 flex items-center gap-1.5"
                    >
                      Next Mission <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                </div>

                {allMastered && (
                  <div className="rounded-xl bg-gradient-to-r from-emerald-950/80 to-cyan-950/70 border border-emerald-400/50 p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                      <Sparkles className="w-4 h-4" /> District Mastered!
                    </div>
                    <p className="text-xs text-slate-200">
                      SM-2 Spaced Repetition is now tracking this district’s memory stability.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenRecallForDistrict(district.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-xs font-semibold text-white"
                      >
                        Practice Recall Deck
                      </button>
                      {nextDistrict && nextUnlocked && (
                        <button
                          type="button"
                          onClick={() => {
                            sfx.unlock();
                            onNavigateDistrict(nextDistrict.id);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white flex items-center gap-1"
                        >
                          Fly to {nextDistrict.name}{' '}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {tab === 'codex' && (
              <>
                <div className="rounded-xl bg-purple-950/35 border border-purple-500/30 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                      <Brain className="w-4 h-4 text-cyan-400" /> Active Recall Deck
                    </span>
                    <span className="text-[11px] text-slate-300">
                      {district.recallCards.length} cards
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Reinforce long-term memory for {district.name} with quick SM-2 recall prompts and keep this 3D island glowing fresh.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenRecallForDistrict(district.id)}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-xs font-bold text-white"
                  >
                    Launch {district.name} Recall Mission
                  </button>
                </div>

                {district.codex.map((sec, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 space-y-2"
                  >
                    <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      {sec.heading}
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4 leading-relaxed">
                      {sec.bullets.map((b, bi) => (
                        <li key={bi}>
                          <RichText text={b} />
                        </li>
                      ))}
                    </ul>
                    {sec.snippet && <CodeBlock code={sec.snippet} />}
                  </div>
                ))}
              </>
            )}
          </div>
        </>
      )}
    </aside>
  );
};
