import React from 'react';
import { AlertOctagon, BookOpen, Briefcase, Map, Radar } from 'lucide-react';
import { sfx } from '../engine/sfx';

interface MobileBottomNavProps {
  activeTab: 'map' | 'crisis' | 'interview' | 'radar' | 'codex';
  onGoMap: () => void;
  onOpenCrisis: () => void;
  onOpenInterview: () => void;
  onOpenRadar: () => void;
  onOpenCodex: () => void;
}

/**
 * Native-feeling fixed 5-tab mobile bottom navigation bar (shown on < 768px screens).
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onGoMap,
  onOpenCrisis,
  onOpenInterview,
  onOpenRadar,
  onOpenCodex,
}) => {
  const items = [
    { id: 'map', label: 'Map', icon: Map, onClick: onGoMap },
    { id: 'crisis', label: 'Crisis', icon: AlertOctagon, onClick: onOpenCrisis },
    { id: 'interview', label: 'Mock', icon: Briefcase, onClick: onOpenInterview },
    { id: 'radar', label: 'Radar', icon: Radar, onClick: onOpenRadar },
    { id: 'codex', label: 'Codex', icon: BookOpen, onClick: onOpenCodex },
  ] as const;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B091D]/95 backdrop-blur-md border-t border-purple-500/25 px-1 py-1.5 grid grid-cols-5 gap-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              sfx.click();
              item.onClick();
            }}
            className={`py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-all ${
              active
                ? 'bg-purple-600/30 text-cyan-300 border border-purple-400/40'
                : 'text-slate-400'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
