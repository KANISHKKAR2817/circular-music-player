import React from 'react';
import { QueueState, DSAMathStep, Song } from '../types';
import { GraduationCap, X, SkipForward, SkipBack, Play, Pause } from 'lucide-react';

interface PresentationModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  queueState: QueueState;
  currentSong: Song | null;
  lastMathStep: DSAMathStep | null;
  onNext: () => void;
  onPrevious: () => void;
  onTogglePlay: () => void;
  isPlaying: boolean;
}

export const PresentationModeModal: React.FC<PresentationModeModalProps> = ({
  isOpen,
  onClose,
  queueState,
  currentSong,
  lastMathStep,
  onNext,
  onPrevious,
  onTogglePlay,
  isPlaying
}) => {
  if (!isOpen) return null;

  const { front, rear, size, capacity, currentIndex } = queueState;
  const fallbackNext = currentIndex === -1 ? 0 : (currentIndex + 1) % capacity;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl studio-panel rounded-3xl p-6 sm:p-8 border border-amber-400/35 shadow-2xl space-y-6 animate-modal-in max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-white/[0.08]">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/25">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-amber-200">
                Viva Presentation Mode
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Live Circular Queue Modulo Arithmetic &amp; Pointer Inspector
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white transition-colors"
            aria-label="Exit Viva Mode"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Now Playing Slide Banner */}
        {currentSong && (
          <div className="studio-subpanel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${currentSong.artworkGradient} flex items-center justify-center shrink-0`}>
                <Play className="w-5 h-5 text-white fill-white ml-0.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-mono text-cyan-300">
                  ACTIVE TRACK · SLOT #{currentIndex}
                </p>
                <p className="text-base font-bold text-white truncate">
                  {currentSong.title} <span className="text-slate-400 font-normal">— {currentSong.artist}</span>
                </p>
              </div>
            </div>
            <button
              onClick={onTogglePlay}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
        )}

        {/* Complexity Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
          <div className="studio-subpanel p-3.5 rounded-2xl space-y-1">
            <span className="text-[10px] text-slate-400">STRUCTURE</span>
            <p className="text-sm font-bold text-cyan-300">Circular Queue</p>
          </div>
          <div className="studio-subpanel p-3.5 rounded-2xl space-y-1">
            <span className="text-[10px] text-slate-400">OPERATION</span>
            <p className="text-sm font-bold text-emerald-300">
              {lastMathStep?.operation || 'READY'}
            </p>
          </div>
          <div className="studio-subpanel p-3.5 rounded-2xl space-y-1">
            <span className="text-[10px] text-slate-400">TIME</span>
            <p className="text-sm font-bold text-amber-300">O(1) Constant</p>
          </div>
          <div className="studio-subpanel p-3.5 rounded-2xl space-y-1">
            <span className="text-[10px] text-slate-400">SPACE</span>
            <p className="text-sm font-bold text-cyan-300">O(N) Fixed</p>
          </div>
        </div>

        {/* Modulo Equation Slide */}
        <div className="rounded-3xl bg-slate-950/80 border border-amber-400/25 p-5 space-y-3 font-mono">
          <div className="flex items-center justify-between text-[11px] font-semibold text-amber-300">
            <span>MODULO INDEX ARITHMETIC</span>
            <span>ZERO SHIFTING OVERHEAD</span>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[11px] text-slate-400 block mb-1">EVALUATION</span>
              <p className="text-lg sm:text-xl font-bold text-cyan-300">
                {lastMathStep?.formula || `(${currentIndex} + 1) % ${capacity} = ${fallbackNext}`}
              </p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 font-bold text-sm">
              TARGET SLOT = #{lastMathStep?.resultIndex ?? fallbackNext}
            </div>
          </div>

          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            {lastMathStep?.description ||
              'Circular traversal computes the next array slot using modulo arithmetic, preventing O(N) element shifts.'}
          </p>
        </div>

        {/* Pointer Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center text-xs">
          <div className="p-3 rounded-2xl bg-cyan-500/[0.08] border border-cyan-500/30 text-cyan-200">
            <span className="text-[10px] text-cyan-400 block">FRONT</span>
            <span className="text-xl font-bold">{front === -1 ? '—' : front}</span>
          </div>
          <div className="p-3 rounded-2xl bg-rose-500/[0.08] border border-rose-500/30 text-rose-200">
            <span className="text-[10px] text-rose-400 block">REAR</span>
            <span className="text-xl font-bold">{rear === -1 ? '—' : rear}</span>
          </div>
          <div className="p-3 rounded-2xl studio-subpanel text-slate-200">
            <span className="text-[10px] text-slate-400 block">SIZE</span>
            <span className="text-xl font-bold">{size}</span>
          </div>
          <div className="p-3 rounded-2xl studio-subpanel text-slate-200">
            <span className="text-[10px] text-slate-400 block">CAPACITY</span>
            <span className="text-xl font-bold">{capacity}</span>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onPrevious}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] font-mono text-xs font-semibold transition-colors"
            >
              <SkipBack className="w-4 h-4" />
              <span>Prev (idx - 1 + {capacity}) % {capacity}</span>
            </button>
            <button
              onClick={onNext}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold transition-colors shadow-lg shadow-cyan-500/20"
            >
              <SkipForward className="w-4 h-4" />
              <span>Next (idx + 1) % {capacity}</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs transition-colors"
          >
            Exit Presentation
          </button>
        </div>
      </div>
    </div>
  );
};
