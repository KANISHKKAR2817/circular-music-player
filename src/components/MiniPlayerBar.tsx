import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Maximize2 } from 'lucide-react';
import { QueueState, Song } from '../types';

interface MiniPlayerBarProps {
  currentSong: Song;
  isPlaying: boolean;
  queueState: QueueState;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onOpenPlayer: () => void;
}

export const MiniPlayerBar: React.FC<MiniPlayerBarProps> = ({
  currentSong,
  isPlaying,
  queueState,
  onTogglePlay,
  onNext,
  onPrevious,
  onOpenPlayer
}) => {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl studio-panel rounded-2xl px-4 py-2.5 border border-white/[0.1] shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onOpenPlayer}
          className="flex items-center gap-3 min-w-0 text-left group"
          title="Return to Player & Circular Ring"
        >
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${currentSong.artworkGradient} flex items-center justify-center shrink-0 shadow-md`}>
            <div className={`w-3 h-3 rounded-full bg-slate-950 border border-white/40 ${isPlaying ? 'animate-pulse' : ''}`} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold text-slate-100 truncate group-hover:text-cyan-300 transition-colors">
                {currentSong.title}
              </p>
              <span className="px-1.5 py-0.5 text-[9px] font-mono rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                #{queueState.currentIndex === -1 ? 0 : queueState.currentIndex}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{currentSong.artist}</p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onPrevious}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors"
            aria-label="Previous track"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>
          <button
            onClick={onTogglePlay}
            className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors shadow-md shadow-cyan-500/25"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>
          <button
            onClick={onNext}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors"
            aria-label="Next track"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>
          <button
            onClick={onOpenPlayer}
            className="hidden sm:inline-flex p-2 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-white/[0.06] transition-colors ml-1"
            title="Expand Player"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
