import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Download,
  Lock,
  Search,
  ShieldCheck,
  StickyNote,
  X,
} from 'lucide-react';
import { DISTRICTS, TIER_META } from '../data/districts';
import { DOTNET_TRAPS } from '../data/traps';
import { sfx } from '../engine/sfx';
import { useGame } from '../store/useGameStore';
import { DistrictId, Tier } from '../types/game';
import { CodeBlock } from './CodeBlock';
import { RichText } from './RichText';

interface CodexModalProps {
  onClose: () => void;
  onFlyToDistrict: (id: DistrictId) => void;
  onNotify?: (msg: string) => void;
}

type CodexTab = 'handbook' | 'traps';

export const CodexModal: React.FC<CodexModalProps> = ({
  onClose,
  onFlyToDistrict,
  onNotify,
}) => {
  const { state, dispatch } = useGame();
  const [tab, setTab] = useState<CodexTab>('handbook');
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<Tier | 'all'>('all');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISTRICTS.filter((d) => {
      if (tier !== 'all' && d.tier !== tier) return false;
      if (!q) return true;
      const note = state.notes?.[d.id] || '';
      const haystack = [
        d.name,
        d.subtitle,
        d.summary,
        d.memoryPalaceAnchor,
        note,
        ...d.codex.flatMap((c) => [c.heading, ...c.bullets]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, tier, state.notes]);

  const filteredTraps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOTNET_TRAPS.filter((t) => {
      if (tier !== 'all' && t.tier !== tier) return false;
      if (!q) return true;
      return `${t.title} ${t.trapCode} ${t.safeCode} ${t.whyItMatters}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, tier]);

  const exportMarkdown = () => {
    const lines: string[] = [
      `# DotNetQuest 3D — Personal .NET Mastery Cheat-Sheet`,
      `Exported for **${state.playerName}** on ${new Date().toISOString().slice(0, 10)}`,
      '',
      `## ${DISTRICTS.length} Runtime Districts & Notes`,
      '',
    ];

    for (const d of DISTRICTS) {
      lines.push(`### ${d.order}. ${d.name} (${TIER_META[d.tier].name})`);
      lines.push(`> **Memory Anchor:** ${d.memoryPalaceAnchor}`);
      for (const sec of d.codex) {
        lines.push(`**${sec.heading}**`);
        for (const b of sec.bullets) lines.push(`- ${b}`);
        if (sec.snippet) {
          lines.push('```csharp', sec.snippet, '```');
        }
      }
      const note = state.notes?.[d.id]?.trim();
      if (note) {
        lines.push(`**My Notes:** ${note}`);
      }
      lines.push('');
    }

    lines.push(`## ${DOTNET_TRAPS.length} Classic .NET Traps vs. Safe Idioms`, '');
    for (const tr of DOTNET_TRAPS) {
      lines.push(`### ${tr.title} (Tier ${tr.tier})`);
      lines.push(`- **Why it matters:** ${tr.whyItMatters}`);
      lines.push('```csharp', '// TRAP:', tr.trapCode, '', '// SAFE:', tr.safeCode, '```', '');
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dotnetquest-cheatsheet-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    sfx.success();
    onNotify?.('Exported .NET Cheat-Sheet & Personal Notes as Markdown (.md)!');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="blueprint-glass w-full max-w-4xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold tracking-wider uppercase text-amber-200 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              .NET Visual Codex &amp; Idioms
            </h2>
            <p className="text-xs text-slate-400">
              {DISTRICTS.length} District handbooks, {DOTNET_TRAPS.length} Trap vs. Safe production .NET idioms, personal notes, and Markdown export.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportMarkdown}
              className="px-3 py-1.5 rounded-xl bg-emerald-600/80 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export .MD
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs + Search + Tier Filter */}
        <div className="px-5 py-3 border-b border-slate-800/70 flex flex-wrap items-center gap-2 bg-slate-950/40">
          <div className="flex gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setTab('handbook');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                tab === 'handbook'
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Handbook ({DISTRICTS.length})
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setTab('traps');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                tab === 'traps'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" /> Trap vs. Safe ({DOTNET_TRAPS.length})
            </button>
          </div>

          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Span, Decorator, async void, LOH..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex gap-1">
            {(['all', 1, 2, 3, 4] as const).map((t) => (
              <button
                key={String(t)}
                type="button"
                onClick={() => setTier(t)}
                className={`px-2.5 py-2 rounded-xl text-xs font-semibold ${
                  tier === t
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t === 'all' ? 'All' : `T${t}`}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'handbook'
            ? results.map((d) => {
                const unlocked = state.districts[d.id]?.unlocked || state.settings.freeRoam;
                const noteVal = state.notes?.[d.id] || '';
                return (
                  <div
                    key={d.id}
                    className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: d.accentColor }}
                          />
                          <h3 className="font-display text-sm font-bold text-white">
                            {d.order}. {d.name}
                          </h3>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {TIER_META[d.tier].name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{d.subtitle}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          onClose();
                          onFlyToDistrict(d.id);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-purple-600/40 border border-slate-700 hover:border-purple-400 text-xs font-semibold text-cyan-200 flex items-center gap-1"
                      >
                        {unlocked ? (
                          <>
                            Warp to Island <ArrowUpRight className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" /> Preview
                          </>
                        )}
                      </button>
                    </div>

                    <div className="text-xs text-purple-200/90 bg-purple-950/30 border border-purple-500/20 rounded-xl px-3 py-2">
                      <strong>Memory Anchor:</strong> <RichText text={d.memoryPalaceAnchor} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {d.codex.map((sec, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3 space-y-2"
                        >
                          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                            {sec.heading}
                          </div>
                          <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                            {sec.bullets.map((b, bi) => (
                              <li key={bi}>
                                <RichText text={b} />
                              </li>
                            ))}
                          </ul>
                          {sec.snippet && <CodeBlock code={sec.snippet} />}
                        </div>
                      ))}
                    </div>

                    {/* Personal Notes (synced in Snapshots!) */}
                    <div className="pt-1 space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                        <StickyNote className="w-3 h-3" /> Personal Study Note (Saved in Snapshot)
                      </label>
                      <textarea
                        rows={2}
                        value={noteVal}
                        onChange={(e) =>
                          dispatch({
                            type: 'SAVE_NOTE',
                            districtId: d.id,
                            text: e.target.value,
                          })
                        }
                        placeholder={`Add your own ${d.name} reminder or interview example...`}
                        className="w-full rounded-xl bg-slate-950/80 border border-slate-800 focus:border-amber-400/60 px-3 py-2 text-xs text-slate-200 focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                );
              })
            : filteredTraps.map((tr) => (
                <div
                  key={tr.id}
                  className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-amber-300">
                        T{tr.tier}
                      </span>
                      <RichText text={tr.title} />
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        onClose();
                        onFlyToDistrict(tr.districtId);
                      }}
                      className="text-[11px] font-semibold text-cyan-300 hover:underline flex items-center gap-1"
                    >
                      Open District <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-rose-950/25 border border-rose-500/40 p-3 space-y-1.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-rose-400 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Classic .NET Trap
                      </div>
                      <CodeBlock code={tr.trapCode} />
                    </div>
                    <div className="rounded-xl bg-emerald-950/25 border border-emerald-500/40 p-3 space-y-1.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Production Safe Idiom
                      </div>
                      <CodeBlock code={tr.safeCode} />
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <RichText text={tr.whyItMatters} />
                    </span>
                  </div>
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};
