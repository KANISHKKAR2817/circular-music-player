import React from 'react';
import { Song, QueueState, DSAMathStep } from '../types';
import { Cpu, Sliders, Hash, ArrowRight } from 'lucide-react';

interface DSAModePanelProps {
  queueArray: (Song | null)[];
  queueState: QueueState;
  lastMathStep: DSAMathStep | null;
  onResizeCapacity: (newCap: number) => void;
  onSelectIndex: (index: number) => void;
}

export const DSAModePanel: React.FC<DSAModePanelProps> = ({
  queueArray,
  queueState,
  lastMathStep,
  onResizeCapacity,
  onSelectIndex
}) => {
  const { capacity, front, rear, currentIndex, size } = queueState;

  return (
    <section className="w-full studio-panel rounded-3xl p-6 space-y-5 animate-modal-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-bold text-slate-100">
                1D Array Memory Tape
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 rounded-full">
                O(1) Access
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Contiguous fixed buffer of {capacity} slots with modulo index wrap-around
            </p>
          </div>
        </div>

        {/* Capacity Resizer */}
        <div className="inline-flex items-center gap-3 studio-subpanel px-3.5 py-2 rounded-xl text-xs font-mono">
          <Sliders className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">Capacity</span>
          <span className="font-bold text-cyan-300">{capacity}</span>
          <div className="flex items-center gap-1 pl-1 border-l border-white/[0.08]">
            <button
              onClick={() => onResizeCapacity(Math.max(4, capacity - 1))}
              disabled={capacity <= 4 || size > capacity - 1}
              className="w-6 h-6 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] disabled:opacity-30 text-slate-200 transition-colors"
              aria-label="Decrease capacity"
            >
              −
            </button>
            <button
              onClick={() => onResizeCapacity(Math.min(16, capacity + 1))}
              disabled={capacity >= 16}
              className="w-6 h-6 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] disabled:opacity-30 text-slate-200 transition-colors"
              aria-label="Increase capacity"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Memory Slots Grid with Wrap-Around Jump Arc */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>Memory Range [0 .. {capacity - 1}]</span>
          <span>
            <span className="text-cyan-300">front = {front}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="text-rose-300">rear = {rear}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="text-emerald-300">curr = {currentIndex}</span>
          </span>
        </div>

        {/* Visual Wrap-Around Arc from [cap - 1] back to [0] */}
        <div className="relative hidden sm:block h-7 w-full px-6" aria-hidden="true">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 800 28" preserveAspectRatio="none">
            <defs>
              <marker id="mem-wrap-arrow" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill={lastMathStep?.operation === 'WRAP_AROUND' ? '#fbbf24' : '#38bdf8'} />
              </marker>
            </defs>
            <path
              d="M 780 26 C 720 2, 80 2, 20 24"
              fill="none"
              stroke={lastMathStep?.operation === 'WRAP_AROUND' ? '#fbbf24' : '#38bdf8'}
              strokeWidth={lastMathStep?.operation === 'WRAP_AROUND' ? '2.2' : '1.4'}
              strokeOpacity={lastMathStep?.operation === 'WRAP_AROUND' ? '0.95' : '0.45'}
              strokeDasharray="6 4"
              className="animate-dash-flow"
              markerEnd="url(#mem-wrap-arrow)"
            />
          </svg>
          <span
            className={`absolute left-1/2 -top-1 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold border ${
              lastMathStep?.operation === 'WRAP_AROUND'
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                : 'bg-slate-900/90 text-cyan-300 border-white/[0.08]'
            }`}
          >
            wrap [{capacity - 1} → 0]
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {queueArray.map((song, i) => {
            const isFront = i === front;
            const isRear = i === rear;
            const isCurrent = i === currentIndex;
            const isEmpty = song === null;

            return (
              <button
                key={`array-slot-${i}`}
                onClick={() => !isEmpty && onSelectIndex(i)}
                disabled={isEmpty}
                className={`relative flex flex-col justify-between p-2.5 rounded-2xl border text-left transition-all min-h-[92px] ${
                  isEmpty
                    ? 'bg-slate-950/40 border-dashed border-slate-800 text-slate-600 cursor-default'
                    : isCurrent
                    ? 'bg-cyan-500/12 border-cyan-400/70 text-cyan-100 ring-1 ring-cyan-400/30 shadow-lg shadow-cyan-500/10'
                    : 'bg-slate-900/70 border-white/[0.08] text-slate-200 hover:border-white/[0.2]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] font-mono font-bold text-slate-500">[{i}]</span>
                  <div className="flex items-center gap-0.5">
                    {isFront && (
                      <span className="px-1 py-0.2 text-[8px] font-mono font-bold bg-cyan-400 text-slate-950 rounded">
                        F
                      </span>
                    )}
                    {isRear && (
                      <span className="px-1 py-0.2 text-[8px] font-mono font-bold bg-rose-500 text-white rounded">
                        R
                      </span>
                    )}
                  </div>
                </div>

                <div className="my-1.5">
                  {song ? (
                    <span className="text-[11px] font-semibold truncate block" title={song.title}>
                      {song.title}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-slate-600">null</span>
                  )}
                </div>

                <div className="text-[9px] font-mono pt-1 border-t border-white/[0.06] w-full">
                  {isCurrent ? (
                    <span className="text-emerald-300 font-semibold">ACTIVE</span>
                  ) : song ? (
                    <span className="text-slate-400">QUEUED</span>
                  ) : (
                    <span className="text-slate-700">FREE</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Formula Evaluation + Equations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-7 studio-subpanel rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-slate-300 inline-flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-cyan-400" />
              Live Modulo Evaluation
            </span>
            {lastMathStep && (
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/25 rounded-full">
                {lastMathStep.operation}
              </span>
            )}
          </div>

          {lastMathStep ? (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-black/40 border border-white/[0.06] font-mono text-xs">
                <span className="text-cyan-300 font-semibold">{lastMathStep.formula}</span>
                <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                  <ArrowRight className="w-3.5 h-3.5" />
                  Slot #{lastMathStep.resultIndex}
                </span>
              </div>
              <p className="text-xs text-slate-400">{lastMathStep.description}</p>
            </div>
          ) : (
            <p className="text-xs font-mono text-slate-500 py-1.5">
              Step Next or Previous to inspect live modulo arithmetic.
            </p>
          )}
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 gap-2 font-mono text-xs">
          <div className="studio-subpanel rounded-2xl px-4 py-3 flex flex-col justify-center">
            <span className="text-[10px] text-cyan-400 font-semibold">FORWARD STEP</span>
            <code className="text-slate-200 mt-0.5">next = (idx + 1) % {capacity}</code>
          </div>
          <div className="studio-subpanel rounded-2xl px-4 py-3 flex flex-col justify-center">
            <span className="text-[10px] text-rose-400 font-semibold">BACKWARD STEP</span>
            <code className="text-slate-200 mt-0.5">prev = (idx - 1 + {capacity}) % {capacity}</code>
          </div>
        </div>
      </div>
    </section>
  );
};
