import React from 'react';
import { Song, QueueState } from '../types';
import { Play, Trash2, Zap, Heart, Plus, ListMusic, LogOut } from 'lucide-react';

interface PlaylistProps {
  queueArray: (Song | null)[];
  queueState: QueueState;
  onSelectSong: (index: number) => void;
  onRemoveSong: (index: number) => void;
  onDequeueFront: () => void;
  onPlayNext: (song: Song) => void;
  onToggleFavorite: (song: Song) => void;
  favoriteIds: string[];
  onOpenAddModal: () => void;
}

export const Playlist: React.FC<PlaylistProps> = ({
  queueArray,
  queueState,
  onSelectSong,
  onRemoveSong,
  onDequeueFront,
  onPlayNext,
  onToggleFavorite,
  favoriteIds,
  onOpenAddModal
}) => {
  const { front, rear, currentIndex, size, capacity } = queueState;

  const activeEntries = queueArray
    .map((song, index) => ({ song, index }))
    .filter(entry => entry.song !== null) as { song: Song; index: number }[];

  return (
    <section className="w-full studio-panel rounded-3xl p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
            <ListMusic className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-bold text-slate-100">
                Circular Queue Tracks
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 rounded-full">
                {size}/{capacity} Slots
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Click any track to jump the active pointer in O(1)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onDequeueFront}
            disabled={size === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 disabled:opacity-35 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Dequeue Front</span>
          </button>
          <button
            onClick={onOpenAddModal}
            disabled={size >= capacity}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 transition-colors shadow-md shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Enqueue</span>
          </button>
        </div>
      </div>

      {/* Track List */}
      {activeEntries.length > 0 ? (
        <div className="space-y-2">
          {activeEntries.map(({ song, index }) => {
            const isFront = index === front;
            const isRear = index === rear;
            const isCurrent = index === currentIndex;
            const isFav = favoriteIds.includes(song.id);

            return (
              <div
                key={`song-row-${song.id}-${index}`}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'bg-cyan-500/[0.09] border-cyan-400/50 shadow-sm'
                    : 'bg-white/[0.02] border-white/[0.06] hover:border-white/[0.14] hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-7 text-center text-xs font-mono font-semibold text-slate-500 shrink-0">
                    [{index}]
                  </span>

                  <button
                    onClick={() => onSelectSong(index)}
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${song.artworkGradient} flex items-center justify-center shrink-0 shadow-md group`}
                    aria-label={`Play ${song.title}`}
                  >
                    <Play className="w-4 h-4 text-white fill-white opacity-90 group-hover:scale-110 transition-transform ml-0.5" />
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => onSelectSong(index)}
                        className={`text-sm font-semibold truncate text-left hover:underline ${
                          isCurrent ? 'text-cyan-300' : 'text-slate-100'
                        }`}
                      >
                        {song.title}
                      </button>
                      {isFront && (
                        <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-cyan-400 text-slate-950 rounded">
                          FRONT
                        </span>
                      )}
                      {isRear && (
                        <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-rose-500 text-white rounded">
                          REAR
                        </span>
                      )}
                      {isCurrent && (
                        <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {song.artist} <span className="text-slate-600">·</span>{' '}
                      <span className="text-slate-500">{song.album}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs font-mono text-slate-400 hidden md:inline pr-2">
                    {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                  </span>

                  <button
                    onClick={() => onPlayNext(song)}
                    title="Play Next (Priority Queue)"
                    className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.07] text-slate-400 hover:text-amber-300 hover:border-amber-500/30 transition-colors"
                  >
                    <Zap className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onToggleFavorite(song)}
                    title="Toggle Favorite"
                    className={`p-2 rounded-xl border transition-colors ${
                      isFav
                        ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                        : 'bg-white/[0.03] text-slate-400 border-white/[0.07] hover:text-rose-300'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-400' : ''}`} />
                  </button>

                  <button
                    onClick={() => onRemoveSong(index)}
                    title="Remove from Circular Queue"
                    className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.07] text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-800 rounded-3xl space-y-3">
          <div className="p-3.5 rounded-2xl bg-slate-900 text-slate-500">
            <ListMusic className="w-7 h-7" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-200">
              Circular Queue is Empty
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              Enqueue tracks to populate the ring buffer.
            </p>
          </div>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors"
          >
            Add First Track
          </button>
        </div>
      )}
    </section>
  );
};
