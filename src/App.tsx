import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Orbit, Play, RotateCcw, Sparkles } from 'lucide-react';
import {
  CRISIS_INCIDENTS,
  CrisisIncident,
  DISTRICT_LIVE_ACTION_LABEL,
} from './data/crisisIncidents';
import { DISTRICTS, DISTRICT_MAP } from './data/districts';
import { computeDistrictHealth } from './engine/sm2';
import { sfx } from './engine/sfx';
import { DISTRICT_VISUAL_LEGENDS } from './scene/DistrictSimulators';
import { OverworldCameraPreset, WorldCanvas } from './scene/WorldCanvas';
import { GameProvider, useGame } from './store/useGameStore';
import { DistrictId } from './types/game';
import { TopBar } from './components/TopBar';
import { OverworldHud } from './components/OverworldHud';
import {
  DistrictWorkspace,
  PracticeLayout,
  WorkspaceTab,
} from './components/DistrictWorkspace';
import { CrisisHud } from './components/CrisisHud';
import { SnapshotModal } from './components/SnapshotModal';
import { RecallModal } from './components/RecallModal';
import { CodexModal } from './components/CodexModal';
import { PlacementQuizModal } from './components/PlacementQuizModal';
import { RadarModal } from './components/RadarModal';
import { BossGateModal } from './components/BossGateModal';
import { InterviewModal } from './components/InterviewModal';
import { WelcomeModal } from './components/WelcomeModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ToolkitModal } from './components/ToolkitModal';

function shuffleIncidents(): CrisisIncident[] {
  const arr = [...CRISIS_INCIDENTS];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const GameShell: React.FC = () => {
  const { state, dispatch, effectiveNow } = useGame();

  const [selectedDistrictId, setSelectedDistrictId] = useState<DistrictId | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('learn');
  const [practiceLayout, setPracticeLayout] = useState<PracticeLayout>('focus');
  const [peek3D, setPeek3D] = useState(false);

  const [overworldPreset, setOverworldPreset] = useState<OverworldCameraPreset>('all');
  const [simStepIndex, setSimStepIndex] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [actionPulse, setActionPulse] = useState(0);

  // 3D Production Crisis Defense Arcade State
  const [crisisActive, setCrisisActive] = useState(false);
  const [crisisDeck, setCrisisDeck] = useState<CrisisIncident[]>([]);
  const [crisisIdx, setCrisisIdx] = useState(0);
  const [crisisTime, setCrisisTime] = useState(60);
  const [crisisScore, setCrisisScore] = useState(0);
  const [crisisCombo, setCrisisCombo] = useState(1);
  const [crisisResolved, setCrisisResolved] = useState(0);
  const [crisisComboShieldUsed, setCrisisComboShieldUsed] = useState(false);
  const [crisisFeedback, setCrisisFeedback] = useState<{ ok: boolean; note: string } | null>(
    null
  );
  const [crisisFinished, setCrisisFinished] = useState(false);

  // Modals
  const [showSnapshot, setShowSnapshot] = useState(false);
  const [showCodex, setShowCodex] = useState(false);
  const [showPlacement, setShowPlacement] = useState(false);
  const [showRadar, setShowRadar] = useState(false);
  const [showBosses, setShowBosses] = useState(false);
  const [showInterview, setShowInterview] = useState(false);
  const [showToolkit, setShowToolkit] = useState(false);
  const [showGuide, setShowGuide] = useState(
    () => !state.welcomeDismissed && state.xp === 0 && !state.placementCompleted
  );
  const [recallDistrictFilter, setRecallDistrictFilter] = useState<DistrictId | null | 'all'>(
    null
  );

  const [toast, setToast] = useState<{ msg: string; actionLabel?: string; onAction?: () => void } | null>(
    null
  );

  // Brief 2.2s celebration wake-up on XP earn so the 3D island rewards the learner then returns to calm!
  const prevXpRef = useRef(state.xp);
  useEffect(() => {
    if (state.xp > prevXpRef.current) {
      setCelebrateKey((k) => k + 1);
      setIsCelebrating(true);
      const t = window.setTimeout(() => setIsCelebrating(false), 2200);
      prevXpRef.current = state.xp;
      return () => window.clearTimeout(t);
    }
    prevXpRef.current = state.xp;
  }, [state.xp]);

  useEffect(() => {
    if (!crisisActive || crisisFinished) return;
    const id = window.setInterval(() => {
      setCrisisTime((t) => {
        if (t <= 1) {
          setCrisisFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [crisisActive, crisisFinished]);

  const earnedTools = state.earnedToolIds || [];
  const hasAwaitAnchor = earnedTools.includes('async-harbor');
  const hasMiddlewareShield = earnedTools.includes('aspnet-gateway');
  const hasSpanBlade = earnedTools.includes('zero-alloc-express');

  const activeCrisisToolBadges = useMemo(() => {
    const list: string[] = [];
    if (hasAwaitAnchor) list.push('Await Anchor (+10s)');
    if (hasMiddlewareShield) {
      list.push(crisisComboShieldUsed ? 'Middleware Shield (Used)' : 'Middleware Shield (Combo Safe)');
    }
    if (hasSpanBlade) list.push('Span Blade (+25% Score)');
    return list;
  }, [hasAwaitAnchor, hasMiddlewareShield, hasSpanBlade, crisisComboShieldUsed]);

  const startCrisis = () => {
    const deck = shuffleIncidents();
    setCrisisDeck(deck);
    setCrisisIdx(0);
    setCrisisTime(hasAwaitAnchor ? 70 : 60);
    setCrisisScore(0);
    setCrisisCombo(1);
    setCrisisResolved(0);
    setCrisisComboShieldUsed(false);
    setCrisisFeedback(null);
    setCrisisFinished(false);
    setCrisisActive(true);
    setSelectedDistrictId(null);
    setPeek3D(false);
    // Keep camera calm & steady during Crisis triage (no disorienting auto-spin!)
    setAutoOrbit(false);
    sfx.unlock();
  };

  const exitCrisis = () => {
    setCrisisActive(false);
    setAutoOrbit(false);
  };

  const currentIncident = crisisDeck[crisisIdx] || CRISIS_INCIDENTS[0];

  const handleCrisisAnswer = (isCorrect: boolean) => {
    if (crisisFinished || crisisFeedback) return;
    if (isCorrect) {
      const gained = Math.round(100 * crisisCombo * (hasSpanBlade ? 1.25 : 1));
      const nextScore = crisisScore + gained;
      setCrisisScore(nextScore);
      setCrisisCombo((c) => Math.min(5, c + 1));
      setCrisisResolved((r) => r + 1);
      setCrisisFeedback({ ok: true, note: currentIncident.resolutionNote });
      setCelebrateKey((k) => k + 1);
      dispatch({
        type: 'AWARD_CRISIS_XP',
        amount: Math.round(gained / 4),
        score: nextScore,
      });
      sfx.success();
    } else {
      if (hasMiddlewareShield && !crisisComboShieldUsed) {
        setCrisisComboShieldUsed(true);
        setCrisisFeedback({
          ok: false,
          note: `Middleware Shield protected your x${crisisCombo} combo! ${currentIncident.resolutionNote}`,
        });
      } else {
        setCrisisCombo(1);
        setCrisisFeedback({ ok: false, note: currentIncident.resolutionNote });
      }
      setCrisisTime((t) => Math.max(1, t - 5));
      sfx.error();
    }

    window.setTimeout(() => {
      setCrisisFeedback(null);
      if (crisisIdx + 1 >= crisisDeck.length) {
        setCrisisFinished(true);
      } else {
        setCrisisIdx((i) => i + 1);
      }
    }, 1500);
  };

  const notify = (msg: string, actionLabel?: string, onAction?: () => void) => {
    setToast({ msg, actionLabel, onAction });
    window.setTimeout(() => {
      setToast((cur) => (cur?.msg === msg ? null : cur));
    }, 4800);
  };

  const totalDueCount = useMemo(() => {
    return DISTRICTS.reduce((sum, d) => {
      const h = computeDistrictHealth(
        d.id,
        d.recallCards.map((c) => c.id),
        state,
        effectiveNow
      );
      return sum + h.dueCount;
    }, 0);
  }, [state, effectiveNow]);

  const recommendedDistrict = useMemo(() => {
    const nextUnmastered = DISTRICTS.find((d) => {
      const prog = state.districts[d.id];
      const open = prog?.unlocked || state.settings.freeRoam;
      return open && !prog?.masteredAt;
    });
    return nextUnmastered || DISTRICTS[0];
  }, [state.districts, state.settings.freeRoam]);

  const selectedDistrict = selectedDistrictId ? DISTRICT_MAP[selectedDistrictId] : null;
  const activeVisualCue = crisisActive
    ? currentIncident.visualCue
    : selectedDistrict
      ? selectedDistrict.simulatorSteps[simStepIndex]?.visualCue || 'idle'
      : 'idle';

  // Derive context-adaptive stage mode & 3D calm/split state
  const stageMode: 'overworld' | 'simulator' | 'practice' | 'crisis' = crisisActive
    ? 'crisis'
    : !selectedDistrict
      ? 'overworld'
      : workspaceTab === 'visualize'
        ? 'simulator'
        : 'practice';

  const isFocusScrim =
    stageMode === 'practice' && practiceLayout === 'focus' && !peek3D;
  const calmMode = isFocusScrim && !isCelebrating;

  const viewportSplitRatio =
    stageMode === 'crisis'
      ? 0.52
      : stageMode === 'simulator' ||
          (stageMode === 'practice' && practiceLayout === 'split' && !peek3D)
        ? 0.5
        : 0;

  const show3DStageLegend =
    !crisisActive &&
    Boolean(selectedDistrict) &&
    (stageMode === 'simulator' ||
      (stageMode === 'practice' && practiceLayout === 'split') ||
      peek3D);

  const handleSelectDistrict = (id: DistrictId, forceTab?: WorkspaceTab) => {
    if (crisisActive) return;
    const def = DISTRICT_MAP[id];
    const unlocked = state.districts[id]?.unlocked || state.settings.freeRoam;
    const initialTab: WorkspaceTab =
      forceTab || ((state.earnedToolIds || []).includes(id) ? 'visualize' : 'learn');

    if (!unlocked) {
      sfx.error();
      const preNames = def.prerequisites
        .map((p) => DISTRICT_MAP[p]?.name)
        .filter(Boolean)
        .join(', ');
      notify(
        `${def.name} is locked — clear 2+ missions in ${preNames} first, or enable Free-Roam!`,
        'Enable Free-Roam',
        () => {
          dispatch({ type: 'TOGGLE_FREE_ROAM' });
          setSelectedDistrictId(id);
          setWorkspaceTab(initialTab);
          setPeek3D(false);
          setSimStepIndex(0);
          setActionPulse(0);
          sfx.unlock();
        }
      );
      return;
    }

    sfx.step();
    setSelectedDistrictId(id);
    setWorkspaceTab(initialTab);
    setPeek3D(false);
    setSimStepIndex(0);
    setActionPulse(0);
  };

  const closeWelcome = () => {
    dispatch({ type: 'DISMISS_WELCOME' });
    setShowGuide(false);
  };

  const activeMobileTab = showCodex
    ? 'codex'
    : showRadar
      ? 'radar'
      : showInterview
        ? 'interview'
        : crisisActive
          ? 'crisis'
          : 'map';

  return (
    <div className="w-screen h-screen relative overflow-hidden bg-[#0B091D] select-none">
      {/* Fullscreen Interactive 3D Memory Palace (automatically calms during Focus practice!) */}
      <WorldCanvas
        state={state}
        effectiveNow={effectiveNow}
        selectedDistrictId={selectedDistrictId}
        overworldPreset={overworldPreset}
        activeVisualCue={activeVisualCue}
        autoOrbit={autoOrbit && !calmMode}
        calmMode={calmMode}
        viewportSplitRatio={viewportSplitRatio}
        cameraResetKey={cameraResetKey}
        celebrateKey={celebrateKey}
        actionPulse={actionPulse}
        crisisDistrictId={crisisActive ? currentIncident.districtId : null}
        onSelectDistrict={handleSelectDistrict}
      />

      {/* Calm Dimmed & Softly Blurred Backdrop Scrim in Practice Focus Mode */}
      <div
        className={`fixed inset-0 z-10 pointer-events-none transition-all duration-500 ${
          isFocusScrim
            ? isCelebrating
              ? 'bg-[#070B16]/52 backdrop-blur-[2px]'
              : 'bg-[#070B16]/82 backdrop-blur-[6px]'
            : 'bg-transparent backdrop-blur-0'
        }`}
      />

      {/* Top Navigation & Progress HUD */}
      <TopBar
        totalDueCount={totalDueCount}
        crisisActive={crisisActive}
        isPracticing={stageMode === 'practice' || stageMode === 'crisis'}
        onToggleCrisis={() => (crisisActive ? exitCrisis() : startCrisis())}
        onOpenToolkit={() => setShowToolkit(true)}
        onOpenBosses={() => setShowBosses(true)}
        onOpenInterview={() => setShowInterview(true)}
        onOpenRadar={() => setShowRadar(true)}
        onOpenRecall={() => setRecallDistrictFilter('all')}
        onOpenSnapshot={() => setShowSnapshot(true)}
        onOpenCodex={() => setShowCodex(true)}
        onOpenGuide={() => setShowGuide(true)}
        onGoOverworld={() => {
          setCrisisActive(false);
          setSelectedDistrictId(null);
          setPeek3D(false);
          setAutoOrbit(false);
        }}
      />

      {/* Overworld 3D Camera Preset Bar + Primary Warp CTA */}
      {!crisisActive && !selectedDistrict && (
        <div className="fixed top-[64px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto max-w-[94vw]">
          <div className="blueprint-glass rounded-2xl px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-1.5 text-xs">
            <div className="flex items-center gap-1">
              {(['all', 1, 2, 3] as const).map((preset) => (
                <button
                  key={String(preset)}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setOverworldPreset(preset);
                    setCameraResetKey((k) => k + 1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    overworldPreset === preset
                      ? 'bg-purple-600/50 border border-amber-400/60 text-amber-100'
                      : 'bg-slate-900/70 text-slate-300 hover:text-white'
                  }`}
                >
                  {preset === 'all' ? 'All 12' : `Tier ${preset}`}
                </button>
              ))}
            </div>
            <div className="h-4 w-px bg-slate-700/70 hidden sm:block" />
            <button
              type="button"
              onClick={() => handleSelectDistrict(recommendedDistrict.id)}
              className="px-3 py-1 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-[11px] font-bold text-white flex items-center gap-1.5 shadow-md shadow-purple-950/50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Warp to {recommendedDistrict.name}
            </button>
          </div>
        </div>
      )}

      {/* Overworld District Navigator */}
      {!crisisActive && !selectedDistrict && (
        <OverworldHud onSelectDistrict={handleSelectDistrict} />
      )}

      {/* 3D Interactive Stage Legend + Live Trigger (ONLY visible when 3D is active!) */}
      {show3DStageLegend && selectedDistrict && (
        <div className="hidden lg:flex fixed bottom-3 left-3 z-20 flex-col gap-2 max-w-[calc(50vw-24px)] pointer-events-auto">
          <div className="blueprint-glass rounded-2xl px-3.5 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-cyan-400" /> Interactive 3D Stage
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.step();
                    setActionPulse((p) => p + 1);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-[10px] font-bold text-white flex items-center gap-1 shadow-md"
                >
                  <Play className="w-3 h-3" />
                  {DISTRICT_LIVE_ACTION_LABEL[selectedDistrict.id]}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setAutoOrbit((v) => !v);
                  }}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1 transition-all ${
                    autoOrbit
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Orbit className="w-3 h-3" />
                  {autoOrbit ? 'Turntable ON' : 'Turntable'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setCameraResetKey((k) => k + 1);
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-[10px] font-bold text-slate-300 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Recenter
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DISTRICT_VISUAL_LEGENDS[selectedDistrict.id].map((item, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-slate-900/85 border border-slate-700/80 text-[11px] text-slate-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active District Adaptive Workspace (50/50 Simulator Split OR Centered Focus Practice Studio) */}
      {!crisisActive && selectedDistrict && (
        <DistrictWorkspace
          district={selectedDistrict}
          tab={workspaceTab}
          onChangeTab={(nextTab) => {
            setWorkspaceTab(nextTab);
            setPeek3D(false);
          }}
          practiceLayout={practiceLayout}
          onChangePracticeLayout={(layout) => {
            setPracticeLayout(layout);
            setPeek3D(false);
          }}
          peek3D={peek3D}
          onTogglePeek3D={() => setPeek3D((v) => !v)}
          stepIndex={simStepIndex}
          onChangeStep={setSimStepIndex}
          onClose={() => {
            setSelectedDistrictId(null);
            setPeek3D(false);
            setAutoOrbit(false);
          }}
          onNavigateDistrict={handleSelectDistrict}
          onOpenRecallForDistrict={(id) => setRecallDistrictFilter(id)}
        />
      )}

      {/* 3D Production Crisis Defense Arcade Overlay */}
      {crisisActive && (
        <CrisisHud
          incident={currentIncident}
          timeLeft={crisisTime}
          score={crisisScore}
          combo={crisisCombo}
          resolvedCount={crisisResolved}
          activeToolBadges={activeCrisisToolBadges}
          feedback={crisisFeedback}
          finished={crisisFinished}
          onAnswer={handleCrisisAnswer}
          onRestart={startCrisis}
          onExit={exitCrisis}
        />
      )}

      {/* Native-Feeling Mobile Bottom Navigation Bar (hidden during District & Crisis!) */}
      {!selectedDistrict && !crisisActive && (
        <MobileBottomNav
          activeTab={activeMobileTab}
          onGoMap={() => {
            setCrisisActive(false);
            setShowCodex(false);
            setShowRadar(false);
            setShowInterview(false);
          }}
          onOpenCrisis={startCrisis}
          onOpenInterview={() => setShowInterview(true)}
          onOpenRadar={() => setShowRadar(true)}
          onOpenCodex={() => setShowCodex(true)}
        />
      )}

      {/* Modals */}
      {showGuide && (
        <WelcomeModal
          onStartFresh={() => {
            closeWelcome();
            handleSelectDistrict('type-foundry');
          }}
          onTakePlacement={() => {
            closeWelcome();
            setShowPlacement(true);
          }}
          onStartInterview={() => {
            closeWelcome();
            setShowInterview(true);
          }}
          onEnableFreeRoam={() => {
            closeWelcome();
            if (!state.settings.freeRoam) dispatch({ type: 'TOGGLE_FREE_ROAM' });
            notify('Free-Roam enabled — explore all 12 .NET districts freely!');
          }}
          onClose={closeWelcome}
        />
      )}

      {showToolkit && (
        <ToolkitModal
          onClose={() => setShowToolkit(false)}
          onWarpAndLearn={(id) => handleSelectDistrict(id, 'learn')}
        />
      )}

      {showRadar && (
        <RadarModal
          onClose={() => setShowRadar(false)}
          onFlyToDistrict={handleSelectDistrict}
          onOpenBosses={() => setShowBosses(true)}
        />
      )}

      {showBosses && (
        <BossGateModal
          onClose={() => setShowBosses(false)}
          onNotify={(m) => notify(m)}
        />
      )}

      {showInterview && (
        <InterviewModal
          onClose={() => setShowInterview(false)}
          onNotify={(m) => notify(m)}
        />
      )}

      {showSnapshot && (
        <SnapshotModal
          onClose={() => setShowSnapshot(false)}
          onNotify={(m) => notify(m)}
        />
      )}

      {recallDistrictFilter !== null && (
        <RecallModal
          filterDistrictId={recallDistrictFilter === 'all' ? null : recallDistrictFilter}
          onClose={() => setRecallDistrictFilter(null)}
          onNotify={(m) => notify(m)}
        />
      )}

      {showCodex && (
        <CodexModal
          onClose={() => setShowCodex(false)}
          onFlyToDistrict={handleSelectDistrict}
          onNotify={(m) => notify(m)}
        />
      )}

      {showPlacement && (
        <PlacementQuizModal
          onClose={() => setShowPlacement(false)}
          onNotify={(m) => notify(m)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-[74px] md:bottom-4 right-4 z-50 pointer-events-auto max-w-sm">
          <div className="blueprint-glass rounded-xl px-4 py-3 border-cyan-400/50 flex items-center gap-3 text-xs text-slate-100 shadow-2xl">
            <span>{toast.msg}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  setToast(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shrink-0"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <GameShell />
    </GameProvider>
  );
}
