import React from 'react';
import {
  Music,
  ListMusic,
  History,
  Zap,
  BookOpen,
  BarChart3,
  Heart,
  Layers,
  Keyboard
} from 'lucide-react';
import { ActiveTab, QueueState } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  queueState: QueueState;
  favoriteCount: number;
  stackCount: number;
  priorityCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  queueState,
  favoriteCount,
  stackCount,
  priorityCount
}) => {
  const navItems = [
    { id: 'player' as ActiveTab, label: 'Player & Ring', icon: Music, badge: null },
    { id: 'playlist' as ActiveTab, label: 'Queue Tracks', icon: ListMusic, badge: `${queueState.size}/${queueState.capacity}` },
    { id: 'history' as ActiveTab, label: 'History Stack', icon: History, badge: stackCount > 0 ? `${stackCount}` : null },
    { id: 'priority' as ActiveTab, label: 'Priority Next', icon: Zap, badge: priorityCount > 0 ? `${priorityCount}` : null },
    { id: 'dsa' as ActiveTab, label: 'DSA Metrics', icon: BarChart3, badge: 'O(1)' },
    { id: 'guide' as ActiveTab, label: 'How It Works', icon: BookOpen, badge: null }
  ];

  const fillPct = queueState.capacity > 0 ? Math.round((queueState.size / queueState.capacity) * 100) : 0;
  const statusLabel =
    queueState.size === queueState.capacity
      ? 'FULL'
      : queueState.size === 0
      ? 'EMPTY'
      : 'ACTIVE';

  const statusClasses =
    queueState.size === queueState.capacity
      ? 'text-amber-300 bg-amber-500/10 border-amber-500/25'
      : queueState.size === 0
      ? 'text-slate-400 bg-white/[0.04] border-white/[0.08]'
      : 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25';

  return (
    <>
      {/* Mobile / Tablet Horizontal Pill Navigation */}
      <nav className="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" aria-label="Primary navigation">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/35'
                  : 'bg-slate-900/70 text-slate-400 border-white/[0.07] hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.badge && (
                <span className="px-1.5 py-0.5 text-[10px] font-mono rounded-md bg-white/[0.07]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Desktop Studio Rail */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between studio-panel rounded-3xl p-4 self-start sticky top-[84px]">
        <div className="space-y-6">
          {/* Navigation Section */}
          <div>
            <p className="px-3 text-[10px] font-mono font-semibold tracking-widest text-slate-500 uppercase">
              Workspace
            </p>
            <nav className="mt-2.5 space-y-1" aria-label="Workspace navigation">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                      isActive
                        ? 'bg-cyan-500/12 text-cyan-300 border border-cyan-400/25 shadow-sm'
                        : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono rounded-full ${
                          isActive
                            ? 'bg-cyan-400/20 text-cyan-200'
                            : 'bg-white/[0.05] text-slate-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Live Queue Pointer Telemetry */}
          <div className="studio-subpanel rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                POINTERS
              </span>
              <span className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded-full border ${statusClasses}`}>
                {statusLabel}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono">
              <div className="p-2.5 rounded-xl bg-cyan-500/[0.06] border border-cyan-500/25 flex flex-col items-center">
                <span className="text-[9px] text-cyan-400 font-semibold tracking-wider">FRONT</span>
                <span className="text-base font-bold text-cyan-200 mt-0.5">
                  {queueState.front === -1 ? '—' : queueState.front}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-500/[0.06] border border-rose-500/25 flex flex-col items-center">
                <span className="text-[9px] text-rose-400 font-semibold tracking-wider">REAR</span>
                <span className="text-base font-bold text-rose-200 mt-0.5">
                  {queueState.rear === -1 ? '—' : queueState.rear}
                </span>
              </div>
            </div>

            {/* Buffer Capacity Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Buffer Load</span>
                <span className="text-slate-200 font-semibold">
                  {queueState.size}/{queueState.capacity} ({fillPct}%)
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 transition-all duration-300"
                  style={{ width: `${fillPct}%` }}
                />
              </div>
            </div>

            <div className="px-2.5 py-2 rounded-xl bg-black/30 border border-white/[0.05] text-[10px] font-mono text-cyan-300/90 text-center">
              next = (idx + 1) % {queueState.capacity}
            </div>
          </div>

          {/* Favorites & Shortcuts Summary */}
          <div className="px-2 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                Saved Favorites
              </span>
              <span className="font-mono font-semibold text-slate-200">{favoriteCount}</span>
            </div>

            <div className="pt-2.5 border-t border-white/[0.06] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-500">
                <Keyboard className="w-3 h-3" />
                <span>Shortcuts</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-slate-400">
                <div className="flex items-center justify-between bg-white/[0.03] px-2 py-1 rounded-lg">
                  <span>Play</span>
                  <kbd className="text-slate-200">Space</kbd>
                </div>
                <div className="flex items-center justify-between bg-white/[0.03] px-2 py-1 rounded-lg">
                  <span>Step</span>
                  <kbd className="text-slate-200">← / →</kbd>
                </div>
                <div className="flex items-center justify-between bg-white/[0.03] px-2 py-1 rounded-lg">
                  <span>Memory</span>
                  <kbd className="text-slate-200">D</kbd>
                </div>
                <div className="flex items-center justify-between bg-white/[0.03] px-2 py-1 rounded-lg">
                  <span>Viva</span>
                  <kbd className="text-slate-200">P</kbd>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
