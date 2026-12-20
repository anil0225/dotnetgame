import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Lock,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  INTERVIEW_QUESTIONS,
  INTERVIEW_TRACKS,
  InterviewQuestion,
  InterviewTrack,
} from '../data/interviews';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { RichText } from './RichText';

interface InterviewModalProps {
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const InterviewModal: React.FC<InterviewModalProps> = ({
  onClose,
  onNotify,
}) => {
  const { dispatch } = useGame();
  const [track, setTrack] = useState<InterviewTrack | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!track || finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          finishSession(answers, questions, track);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, finished, answers]);

  const startTrack = (t: InterviewTrack) => {
    sfx.unlock();
    const selected = INTERVIEW_QUESTIONS.slice(0, t.questionCount);
    setTrack(t);
    setQuestions(selected);
    setIdx(0);
    setAnswers(selected.map(() => null));
    setSecondsLeft(t.durationSeconds);
    setFinished(false);
  };

  const finishSession = (
    finalAnswers: (number | null)[],
    qs: InterviewQuestion[],
    activeTrack: InterviewTrack
  ) => {
    setFinished(true);
    const correct = qs.reduce(
      (sum, q, i) => sum + (finalAnswers[i] === q.correctIndex ? 1 : 0),
      0
    );
    const pct = Math.round((correct / Math.max(1, qs.length)) * 100);
    const passed = pct >= 70;
    const xp = Math.round((pct / 100) * activeTrack.xpReward);
    dispatch({ type: 'COMPLETE_INTERVIEW', passed, xp });
    if (passed) sfx.unlock();
    else sfx.step();
  };

  const handleSelect = (optIdx: number) => {
    if (!track || finished) return;
    sfx.click();
    const next = [...answers];
    next[idx] = optIdx;
    setAnswers(next);
    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
    } else {
      finishSession(next, questions, track);
    }
  };

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const correctCount = questions.reduce(
    (sum, q, i) => sum + (answers[i] === q.correctIndex ? 1 : 0),
    0
  );
  const pct = questions.length
    ? Math.round((correctCount / questions.length) * 100)
    : 0;
  const verdict =
    pct >= 85
      ? { label: 'STRONG HIRE', cls: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/50' }
      : pct >= 70
        ? { label: 'HIRE', cls: 'text-cyan-300 bg-cyan-500/20 border-cyan-400/50' }
        : pct >= 50
          ? { label: 'LEAN HIRE', cls: 'text-amber-300 bg-amber-500/20 border-amber-400/50' }
          : { label: 'NEEDS PREP', cls: 'text-rose-300 bg-rose-500/20 border-rose-400/50' };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-3xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold tracking-wider uppercase text-amber-200 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyan-400" />
              Strict .NET Mock Interview
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-amber-400" /> Whiteboard Mode — Hints &amp; Codex locked until grading.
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
          {!track ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {INTERVIEW_TRACKS.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400/60 p-4 flex flex-col justify-between space-y-4 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] font-bold">
                        {t.badge}
                      </span>
                      <span className="text-xs font-mono text-amber-300">
                        Up to +{t.xpReward} XP
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white">
                      {t.name}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {t.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => startTrack(t)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-bold text-white"
                  >
                    Start Timed Round
                  </button>
                </div>
              ))}
            </div>
          ) : finished ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-5 text-center space-y-2">
                <div
                  className={`inline-block px-3 py-1 rounded-full border text-xs font-black tracking-widest ${verdict.cls}`}
                >
                  VERDICT: {verdict.label}
                </div>
                <div className="font-display text-3xl font-extrabold text-white">
                  {correctCount} / {questions.length} ({pct}%)
                </div>
                <p className="text-xs text-slate-400">
                  {track.name} · Earned +{Math.round((pct / 100) * track.xpReward)} XP
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Question-by-Question Debrief
                </div>
                {questions.map((q, i) => {
                  const ok = answers[i] === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl p-3.5 border text-xs space-y-1.5 ${
                        ok
                          ? 'bg-emerald-950/25 border-emerald-500/40'
                          : 'bg-rose-950/25 border-rose-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          {ok ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          )}
                          Q{i + 1}. {q.pillarLabel} ({q.level})
                        </span>
                      </div>
                      <p className="text-slate-200">
                        <RichText text={q.prompt} />
                      </p>
                      <p className="text-emerald-200">
                        <strong>Ideal Answer:</strong>{' '}
                        <RichText text={q.options[q.correctIndex]} />
                      </p>
                      <p className="text-slate-400">
                        <RichText text={q.explanation} />
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onNotify(`Interview complete: ${verdict.label} (${pct}%)`);
                    setTrack(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Done
                </button>
              </div>
            </div>
          ) : (
            (() => {
              const q = questions[idx];
              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-purple-300">
                      {q.pillarLabel} · {q.level} Track
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-slate-400">
                        Q {idx + 1} / {questions.length}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 font-mono font-bold flex items-center gap-1 ${
                          secondsLeft <= 60 ? 'text-rose-400 animate-pulse' : 'text-cyan-300'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" /> {fmtTime(secondsLeft)}
                      </span>
                    </div>
                  </div>

                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all"
                      style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
                    />
                  </div>

                  <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                    <RichText text={q.prompt} />
                  </p>

                  <div className="space-y-2.5">
                    {q.options.map((opt, oi) => (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => handleSelect(oi)}
                        className="w-full text-left px-4 py-3 rounded-xl bg-slate-900/85 hover:bg-purple-600/25 border border-slate-700 hover:border-cyan-400 text-xs sm:text-sm text-slate-100 transition-all"
                      >
                        <RichText text={opt} />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()
          )}
        </div>
      </div>
    </div>
  );
};
