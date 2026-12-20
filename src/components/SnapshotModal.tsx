import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileJson,
  GitMerge,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  computeChecksum,
  computeSnapshotDiff,
  countCompletedMissions,
  countMasteredDistricts,
  downloadSnapshotJson,
  encodeCompactSyncCode,
  parseSnapshotInput,
} from '../engine/snapshot';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { SnapshotFile } from '../types/game';

interface SnapshotModalProps {
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const SnapshotModal: React.FC<SnapshotModalProps> = ({ onClose, onNotify }) => {
  const { state, dispatch } = useGame();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pasteValue, setPasteValue] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [pendingSnapshot, setPendingSnapshot] = useState<SnapshotFile | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const checksum = computeChecksum(state);

  const handleDownload = () => {
    const filename = downloadSnapshotJson(state);
    sfx.success();
    onNotify(`Downloaded snapshot: ${filename}`);
  };

  const handleCopySyncCode = async () => {
    try {
      const code = encodeCompactSyncCode(state);
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      sfx.success();
      onNotify('Copied compact Sync Code (DNQ1:...) to clipboard!');
      window.setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      setParseError('Could not access clipboard — please use Download .JSON Snapshot instead.');
    }
  };

  const inspectRawSnapshot = (raw: string) => {
    const res = parseSnapshotInput(raw);
    if (!res.ok) {
      setParseError(res.error);
      setPendingSnapshot(null);
      sfx.error();
      return;
    }
    setParseError(null);
    setPendingSnapshot(res.snapshot);
    sfx.step();
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      inspectRawSnapshot(String(reader.result || ''));
    };
    reader.onerror = () => {
      setParseError('Failed to read the selected file.');
    };
    reader.readAsText(file);
  };

  const diff = pendingSnapshot
    ? computeSnapshotDiff(state, pendingSnapshot.payload)
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-2xl max-h-[90vh] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <FileJson className="w-5 h-5 text-cyan-400" />
              Local Progress &amp; Cross-Device Snapshot
            </h2>
            <p className="text-xs text-slate-400">
              100% local-first for GitHub Pages. Download a verified snapshot or copy a sync code to resume on any device.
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
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Current Device Card */}
          <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-300">
                  This Device Profile
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Checksum: {checksum.slice(0, 8)}
                </span>
              </div>
              <input
                type="text"
                value={state.playerName}
                onChange={(e) =>
                  dispatch({ type: 'SET_PLAYER_NAME', name: e.target.value })
                }
                placeholder="Your learner name"
                className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-950/70 p-2 border border-slate-800">
                <div className="text-lg font-extrabold text-cyan-300">{state.xp}</div>
                <div className="text-[10px] text-slate-400">Total XP</div>
              </div>
              <div className="rounded-lg bg-slate-950/70 p-2 border border-slate-800">
                <div className="text-lg font-extrabold text-emerald-300">
                  {countMasteredDistricts(state)} / 12
                </div>
                <div className="text-[10px] text-slate-400">Districts Mastered</div>
              </div>
              <div className="rounded-lg bg-slate-950/70 p-2 border border-slate-800">
                <div className="text-lg font-extrabold text-purple-300">
                  {countCompletedMissions(state)}
                </div>
                <div className="text-[10px] text-slate-400">Missions Cleared</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 min-w-[180px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-950/50"
              >
                <Download className="w-4 h-4" /> Download .JSON Snapshot
              </button>
              <button
                type="button"
                onClick={handleCopySyncCode}
                className="flex-1 min-w-[180px] py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-cyan-200 flex items-center justify-center gap-2"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" /> Copied Sync Code!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Compact Sync Code
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Upload / Restore Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Restore or Merge Snapshot From Another Device
            </h3>

            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-all ${
                dragOver
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-slate-700 hover:border-purple-400/70 bg-slate-900/50'
              }`}
            >
              <Upload className="w-6 h-6 text-cyan-400 mx-auto mb-1.5" />
              <div className="text-xs font-semibold text-slate-200">
                Drop a <span className="font-mono text-cyan-300">.json</span> snapshot file here, or click to browse
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                Integrity checksum is verified automatically before applying changes
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>

            {/* Or Paste Sync Code */}
            <div className="flex gap-2">
              <input
                type="text"
                value={pasteValue}
                onChange={(e) => setPasteValue(e.target.value)}
                placeholder="Or paste DNQ1:... compact sync code here"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => inspectRawSnapshot(pasteValue)}
                disabled={!pasteValue.trim()}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-white"
              >
                Inspect
              </button>
            </div>

            {parseError && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 p-3 flex items-center gap-2 text-xs text-rose-200">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            {/* Side-by-Side Diff Preview */}
            {pendingSnapshot && diff && (
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Verified Snapshot Ready ({diff.incomingPlayerName})
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Exported {new Date(pendingSnapshot.exportedAt).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="text-slate-400 font-semibold">Metric</div>
                  <div className="text-slate-300 font-semibold text-center">This Device</div>
                  <div className="text-cyan-300 font-semibold text-center">Incoming Snapshot</div>

                  <div className="text-slate-400">Total XP</div>
                  <div className="text-center font-mono">{diff.currentXp}</div>
                  <div className="text-center font-mono text-cyan-200">{diff.incomingXp}</div>

                  <div className="text-slate-400">Mastered Districts</div>
                  <div className="text-center font-mono">{diff.currentMastered} / 12</div>
                  <div className="text-center font-mono text-cyan-200">{diff.incomingMastered} / 12</div>

                  <div className="text-slate-400">Missions Cleared</div>
                  <div className="text-center font-mono">{diff.currentMissions}</div>
                  <div className="text-center font-mono text-cyan-200">{diff.incomingMissions}</div>

                  <div className="text-slate-400">SM-2 Cards Tracked</div>
                  <div className="text-center font-mono">{diff.currentReviews}</div>
                  <div className="text-center font-mono text-cyan-200">{diff.incomingReviews}</div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: 'MERGE_STATE', incoming: pendingSnapshot.payload });
                      sfx.unlock();
                      onNotify('Smart-merged progress across both devices!');
                      onClose();
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center justify-center gap-1.5"
                  >
                    <GitMerge className="w-4 h-4" /> Smart Merge (Recommended)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: 'REPLACE_STATE', next: pendingSnapshot.payload });
                      sfx.success();
                      onNotify('Restored snapshot (replaced local state).');
                      onClose();
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" /> Replace This Device
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Danger Zone: Reset */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              Auto-saved continuously in browser localStorage.
            </span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Reset Local Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'RESET_PROGRESS' });
                    setConfirmReset(false);
                    onNotify('Local progress reset to Day 1.');
                    onClose();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
                >
                  Confirm Reset
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
