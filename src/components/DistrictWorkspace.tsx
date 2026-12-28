import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Cpu,
  Eye,
  Maximize2,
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
import { LearnAndEarnView } from './LearnAndEarnView';
import { MissionRunner } from './MissionRunner';
import { RichText } from './RichText';
import { RuntimeVisualLab } from './RuntimeVisualLab';
import { GraduationCap } from 'lucide-react';

export type WorkspaceTab = 'learn' | 'visualize' | 'missions' | 'codex';
export type PracticeLayout = 'focus' | 'split';

interface DistrictWorkspaceProps {
  district: DistrictDefinition;
  tab: WorkspaceTab;
  onChangeTab: (tab: WorkspaceTab) => void;
  practiceLayout: PracticeLayout;
  onChangePracticeLayout: (layout: PracticeLayout) => void;
  peek3D: boolean;
  onTogglePeek3D: () => void;
  stepIndex: number;
  onChangeStep: (idx: number) => void;
  onClose: () => void;
  onNavigateDistrict: (id: DistrictId) => void;
  onOpenRecallForDistrict: (id: DistrictId) => void;
}

export const DistrictWorkspace: React.FC<DistrictWorkspaceProps> = ({
  district,
  tab,
  onChangeTab,
  practiceLayout,
  onChangePracticeLayout,
  peek3D,
  onTogglePeek3D,
  stepIndex,
  onChangeStep,
  onClose,
  onNavigateDistrict,
  onOpenRecallForDistrict,
}) => {
  const { state, dispatch, effectiveNow } = useGame();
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

  useEffect(() => {
    setMissionIdx(0);
    setAutoPlay(false);
  }, [district.id]);

  useEffect(() => {
    if (!autoPlay || tab !== 'visualize') return;
    const timer = window.setInterval(() => {
      const next = (stepIndex + 1) % district.simulatorSteps.length;
      onChangeStep(next);
      sfx.step();
    }, 3400);
    return () => window.clearInterval(timer);
  }, [autoPlay, tab, stepIndex, district.simulatorSteps.length, onChangeStep]);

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

  const nextDistrict = DISTRICTS.find((d) => d.order === district.order + 1);
  const nextUnlocked =
    nextDistrict &&
    (state.settings.freeRoam || state.districts[nextDistrict.id]?.unlocked);

  // All 4 district tabs (Learn, Visual Lab, Play, Codex) default to the calm centered Focus Studio
  const isPracticeTab = true;
  const isFocusStudio = practiceLayout === 'focus';
  const toolEarned = (state.earnedToolIds || []).includes(district.id);

  const toneStyle: Record<string, string> = {
    cyan: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200',
    purple: 'border-purple-500/40 bg-purple-500/10 text-purple-200',
    emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
    amber: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
    rose: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
  };

  // When Peek 3D is active, minimize into a sleek floating pill clear of the bottom-left 3D Stage Legend
  if (peek3D) {
    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:right-4 z-30 pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onTogglePeek3D();
          }}
          className="blueprint-glass rounded-full px-5 py-2.5 border-cyan-400/70 text-xs font-bold text-white flex items-center gap-2 shadow-2xl hover:bg-purple-900/40 transition-all"
        >
          <Maximize2 className="w-3.5 h-3.5 text-cyan-300" />
          Return to {district.name}
        </button>
      </div>
    );
  }

  // Adaptive container geometry:
  // - Mode B (3D Simulator or explicit Split): 50/50 split on desktop, 58vh sheet on mobile
  // - Mode C (Focus-First Missions / Codex): Centered wide Studio (up to 1060px) on desktop, 92% focus on mobile
  const containerGeometry = isFocusStudio
    ? 'top-[58px] bottom-0 left-0 right-0 rounded-t-2xl lg:top-[64px] lg:bottom-4 lg:left-1/2 lg:-translate-x-1/2 lg:right-auto lg:w-[min(94vw,1100px)] lg:rounded-2xl'
    : `bottom-0 left-0 right-0 rounded-t-2xl lg:top-[64px] lg:right-3 lg:bottom-3 lg:left-auto lg:w-[calc(50vw-18px)] lg:min-w-[540px] lg:max-w-[740px] lg:rounded-2xl ${
        mobileCollapsed ? 'h-[62px] lg:h-auto' : 'h-[60vh] lg:h-auto'
      }`;

  return (
    <aside
      className={`fixed z-20 pointer-events-auto blueprint-glass flex flex-col transition-all duration-300 ${containerGeometry}`}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            aria-label="Return to 3D Overworld"
            onClick={(e) => {
              e.stopPropagation();
              sfx.click();
              onClose();
            }}
            className="px-2 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 text-slate-200 flex items-center gap-1 text-xs font-semibold shrink-0"
            title="Return to 3D Overworld"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Map</span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: district.accentColor }}
              />
              <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
                {district.order}. {district.name}
              </h2>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {TIER_META[district.tier].name} · {district.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Focus / Split Layout Switcher (Desktop, Missions & Codex tabs) */}
          {isPracticeTab && (
            <div className="hidden lg:flex items-center bg-slate-900/90 border border-slate-800 rounded-xl p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onChangePracticeLayout('focus');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                  practiceLayout === 'focus'
                    ? 'bg-purple-600/80 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Centered distraction-free studio with calm paused 3D backdrop"
              >
                <Maximize2 className="w-3 h-3" /> Focus
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onChangePracticeLayout('split');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                  practiceLayout === 'split'
                    ? 'bg-cyan-600/80 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="50/50 split alongside live 3D island"
              >
                <Columns2 className="w-3 h-3" /> Split 3D
              </button>
            </div>
          )}

          {/* 1-Click Peek 3D Button (Desktop Focus & Mobile) */}
          {isPracticeTab && (
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onTogglePeek3D();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-cyan-200 flex items-center gap-1"
              title="Temporarily hide panel to inspect & orbit the 3D island"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">View 3D Island</span>
            </button>
          )}

          {health.dueCount > 0 && (
            <button
              type="button"
              onClick={() => onOpenRecallForDistrict(district.id)}
              className="px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-semibold hover:bg-amber-500/30"
            >
              Restore ({health.dueCount})
            </button>
          )}

          {!isFocusStudio && (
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
          )}
        </div>
      </div>

      {/* Tabs */}
      {(!mobileCollapsed || isFocusStudio) && (
        <>
          <div className="grid grid-cols-4 gap-1 p-2 border-b border-slate-800/70 bg-slate-950/40 shrink-0">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onChangeTab('learn');
              }}
              className={`py-2 px-1 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-all ${
                tab === 'learn'
                  ? 'bg-amber-500/25 border border-amber-400/60 text-amber-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">1. Learn {toolEarned ? '✓' : '& Earn'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onChangeTab('visualize');
              }}
              className={`py-2 px-1 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-all ${
                tab === 'visualize'
                  ? 'bg-purple-600/30 border border-purple-400/50 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="truncate">2. Visual Lab</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onChangeTab('missions');
              }}
              className={`py-2 px-1 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-all ${
                tab === 'missions'
                  ? 'bg-purple-600/30 border border-purple-400/50 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Target className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="truncate">3. Play ({completedCount}/{district.missions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onChangeTab('codex');
              }}
              className={`py-2 px-1 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-all ${
                tab === 'codex'
                  ? 'bg-purple-600/30 border border-purple-400/50 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">4. Codex</span>
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {tab === 'learn' && (
              <LearnAndEarnView
                districtId={district.id}
                isWideFocus={isFocusStudio}
                onProceedToSimulator={() => onChangeTab('visualize')}
                onProceedToMissions={() => onChangeTab('missions')}
              />
            )}

            {tab === 'visualize' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-300 leading-relaxed">
                  <RichText text={district.summary} />
                </p>

                <div
                  className={
                    isFocusStudio
                      ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
                      : 'space-y-4'
                  }
                >
                  {/* Left Column: Crisp 2D Live Runtime Diagram + Memory Inspector + Anchor */}
                  <div className={isFocusStudio ? 'lg:col-span-6 space-y-3.5' : 'space-y-3.5'}>
                    <RuntimeVisualLab
                      districtId={district.id}
                      visualCue={currentStep.visualCue}
                      stepIndex={stepIndex}
                    />

                    {/* Live Runtime / Memory Inspector */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {currentStep.memoryInspector.map((item, idx) => (
                        <div
                          key={idx}
                          className={`px-3 py-2 rounded-xl border text-[11px] ${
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

                    {/* Memory Palace Spatial Anchor */}
                    <div className="rounded-xl bg-purple-950/35 border border-purple-500/30 p-3 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5" /> Memory Palace Visual Anchor
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        <RichText text={district.memoryPalaceAnchor} />
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Step Controller + Highlighted C# Code */}
                  <div className={isFocusStudio ? 'lg:col-span-6 space-y-3.5' : 'space-y-3.5'}>
                    <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-3">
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
                            title={autoPlay ? 'Pause' : 'Auto-Play Steps'}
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
                    </div>

                    {/* Highlighted Live C# Snippet */}
                    <CodeBlock
                      code={district.simulatorCode}
                      activeLines={currentStep.activeLines}
                      comfortable
                    />

                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        onChangeTab('missions');
                      }}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-950/50"
                    >
                      Play Hands-On Missions <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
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
                        className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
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

                <div className="rounded-2xl bg-slate-900/65 border border-slate-800 p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                    <h3 className="text-sm sm:text-base font-bold text-white">
                      <RichText text={activeMission.title} />
                    </h3>
                    <span className="text-xs font-mono text-amber-300 shrink-0">
                      +{activeMission.xp} XP
                    </span>
                  </div>
                  <MissionRunner
                    mission={activeMission}
                    isWideFocus={isFocusStudio}
                    earnedToolIds={state.earnedToolIds || []}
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

                {/* Footer Row: Memory Anchor + Next Mission */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] text-purple-200/85 flex items-center gap-1.5 max-w-xl">
                    <Brain className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span className="truncate">
                      <RichText text={district.memoryPalaceAnchor} />
                    </span>
                  </div>

                  {missionIdx < district.missions.length - 1 && (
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
                  )}
                </div>

                {allMastered && (
                  <div className="rounded-xl bg-gradient-to-r from-emerald-950/80 to-cyan-950/70 border border-emerald-400/50 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                        <Sparkles className="w-4 h-4" /> District Mastered!
                      </div>
                      <p className="text-xs text-slate-200">
                        SM-2 Spaced Repetition is now tracking this district’s memory stability.
                      </p>
                    </div>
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
                          Warp to {nextDistrict.name}{' '}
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
                <div className="rounded-xl bg-purple-950/35 border border-purple-500/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                      <Brain className="w-4 h-4 text-cyan-400" /> Active Recall Deck ({district.recallCards.length} cards)
                    </span>
                    <p className="text-xs text-slate-300">
                      Reinforce long-term memory for {district.name} with quick SM-2 recall prompts and restore island freshness.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenRecallForDistrict(district.id)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-xs font-bold text-white shrink-0"
                  >
                    Launch Recall Mission
                  </button>
                </div>

                <div
                  className={
                    isFocusStudio
                      ? 'grid grid-cols-1 lg:grid-cols-2 gap-4'
                      : 'space-y-3'
                  }
                >
                  {district.codex.map((sec, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-2.5"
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
                      {sec.snippet && <CodeBlock code={sec.snippet} comfortable={isFocusStudio} />}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </aside>
  );
};
