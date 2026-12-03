import React from 'react';
import { Song } from '../types';
import { PriorityQueue } from '../dataStructures/PriorityQueue';
import { Zap, Play, Trash2, ArrowDown } from 'lucide-react';

interface PriorityQueuePanelProps {
  priorityQueue: PriorityQueue;
  onPlaySong: (song: Song) => void;
  onRemovePriority: (songId: string) => void;
}

export const PriorityQueuePanel: React.FC<PriorityQueuePanelProps> = ({
  priorityQueue,
  onPlaySong,
  onRemovePriority
}) => {
  const { highPriority, normalPriority } = priorityQueue.getGroupedItems();

  return (
    <section className="w-full studio-panel rounded-3xl p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-bold text-slate-100">
                Priority Queue — Play Next
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/25 rounded-full">
                {priorityQueue.size()} Queued
              </span>
            </div>
            <p className="text-xs text-slate-400">
              High-priority tracks preempt normal Circular Queue traversal on Next
            </p>
          </div>
        </div>
      </div>

      {/* High Priority Tier */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
            <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            LEVEL 2 · HIGH PRIORITY
          </span>
          <span className="text-slate-400">{highPriority.length} tracks</span>
        </div>

        {highPriority.length > 0 ? (
          <div className="space-y-2">
            {highPriority.map((item) => (
              <div
                key={`high-pri-${item.song.id}`}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-500/[0.08] border border-amber-500/35"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.song.artworkGradient} flex items-center justify-center shrink-0`}>
                    <Zap className="w-4 h-4 text-amber-200" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-100 truncate">{item.song.title}</h4>
                    <p className="text-xs text-slate-400 truncate">{item.song.artist}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onPlaySong(item.song)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors"
                  >
                    Play Now
                  </button>
                  <button
                    onClick={() => onRemovePriority(item.song.id)}
                    className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-400 hover:text-rose-400 transition-colors"
                    aria-label={`Remove ${item.song.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5 rounded-2xl studio-subpanel border-dashed text-xs font-mono text-slate-500 text-center">
            No High Priority tracks queued. Click &ldquo;Play Next&rdquo; on any track to preempt the queue.
          </div>
        )}
      </div>

      {/* Fallback Connector */}
      <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-slate-500">
        <ArrowDown className="w-3.5 h-3.5 text-cyan-400" />
        <span>Falls back to Circular Queue ring when empty</span>
      </div>

      {/* Normal Tier */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="font-semibold">LEVEL 1 · NORMAL PRIORITY</span>
          <span>{normalPriority.length} tracks</span>
        </div>

        {normalPriority.length > 0 ? (
          <div className="space-y-2">
            {normalPriority.map((item) => (
              <div
                key={`norm-pri-${item.song.id}`}
                className="flex items-center justify-between p-3 rounded-2xl studio-subpanel"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${item.song.artworkGradient} flex items-center justify-center shrink-0`}>
                    <Play className="w-3 h-3 text-white fill-white ml-0.5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-slate-200 truncate">{item.song.title}</h4>
                    <p className="text-[11px] text-slate-400 truncate">{item.song.artist}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-500">Normal</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-2xl studio-subpanel text-xs font-mono text-slate-500 text-center">
            Standard playback is managed directly by the Circular Queue ring.
          </div>
        )}
      </div>
    </section>
  );
};
