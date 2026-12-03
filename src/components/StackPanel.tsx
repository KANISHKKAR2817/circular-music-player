import React from 'react';
import { Song } from '../types';
import { Stack } from '../dataStructures/Stack';
import { History, Layers, ArrowUp, Trash2, Play } from 'lucide-react';

interface StackPanelProps {
  stack: Stack<Song>;
  onPlaySong: (song: Song) => void;
  onPopStack: () => void;
  onClearStack: () => void;
}

export const StackPanel: React.FC<StackPanelProps> = ({
  stack,
  onPlaySong,
  onPopStack,
  onClearStack
}) => {
  const items = stack.getItemsTopFirst();

  return (
    <section className="w-full studio-panel rounded-3xl p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-violet-300">
            <History className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-bold text-slate-100">
                Playback History Stack
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-violet-500/15 text-violet-300 border border-violet-500/25 rounded-full">
                LIFO · {stack.size()} Items
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Last-In, First-Out stack recording played tracks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onPopStack}
            disabled={stack.isEmpty()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold bg-white/[0.04] border border-white/[0.08] hover:border-violet-400/40 disabled:opacity-35 text-slate-200 transition-colors"
          >
            <ArrowUp className="w-3.5 h-3.5 text-violet-400" />
            <span>Pop Top</span>
          </button>
          <button
            onClick={onClearStack}
            disabled={stack.isEmpty()}
            className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-rose-500/40 disabled:opacity-35 text-slate-400 hover:text-rose-400 transition-colors"
            title="Clear History Stack"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stack Telemetry */}
      <div className="studio-subpanel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-3 text-violet-300">
          <span>PUSH O(1)</span>
          <span className="text-slate-600">·</span>
          <span>POP O(1)</span>
          <span className="text-slate-600">·</span>
          <span>PEEK O(1)</span>
        </div>
        <span className="text-emerald-300 truncate max-w-xs">
          TOP = {stack.peek() ? `"${stack.peek()?.title}"` : 'EMPTY'}
        </span>
      </div>

      {/* Stack Elements */}
      {items.length > 0 ? (
        <div className="space-y-2">
          {items.map((song, idx) => {
            const isTop = idx === 0;
            return (
              <div
                key={`stack-item-${song.id}-${idx}`}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                  isTop
                    ? 'bg-violet-500/[0.1] border-violet-400/50 shadow-sm'
                    : 'bg-white/[0.02] border-white/[0.06]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-xs font-mono font-semibold text-slate-500 w-7 shrink-0">
                    #{items.length - idx}
                  </span>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${song.artworkGradient} flex items-center justify-center shrink-0`}>
                    <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-100 truncate">{song.title}</h4>
                      {isTop && (
                        <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-violet-400 text-slate-950 rounded">
                          TOP
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate">{song.artist}</p>
                  </div>
                </div>

                <button
                  onClick={() => onPlaySong(song)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-500/30 transition-colors shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Replay</span>
                </button>
              </div>
            );
          })}
          <div className="text-center pt-2 text-[10px] font-mono text-slate-600">
            ─── STACK BASE ───
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-10 text-center border border-dashed border-slate-800 rounded-3xl space-y-2">
          <Layers className="w-7 h-7 text-slate-600" />
          <p className="text-xs font-mono text-slate-400">
            History stack is empty. Play a track to push onto the stack.
          </p>
        </div>
      )}
    </section>
  );
};
