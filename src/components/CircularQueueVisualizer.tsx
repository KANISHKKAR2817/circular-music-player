import React, { useEffect, useMemo, useState } from 'react';
import { Song, QueueState, DSAMathStep } from '../types';
import {
  Play,
  Trash2,
  Zap,
  Radio,
  CornerDownRight,
  Plus,
  LogOut,
  RotateCw
} from 'lucide-react';

interface CircularQueueVisualizerProps {
  queueArray: (Song | null)[];
  queueState: QueueState;
  currentSong: Song | null;
  isPlaying: boolean;
  lastMathStep?: DSAMathStep | null;
  onSelectNode: (index: number) => void;
  onRemoveNode: (index: number) => void;
  onPlayNextNode: (song: Song) => void;
  onDequeueFront: () => void;
  onOpenAddModal: () => void;
}

const VIEWBOX_SIZE = 460;
const CENTER = VIEWBOX_SIZE / 2;
const RING_RADIUS = 162;

export const CircularQueueVisualizer: React.FC<CircularQueueVisualizerProps> = ({
  queueArray,
  queueState,
  currentSong,
  isPlaying,
  lastMathStep,
  onSelectNode,
  onRemoveNode,
  onPlayNextNode,
  onDequeueFront,
  onOpenAddModal
}) => {
  const { capacity, front, rear, currentIndex, size } = queueState;
  const [pulseKey, setPulseKey] = useState(0);

  // Trigger shockwave animation whenever active slot or math operation changes
  useEffect(() => {
    setPulseKey(prev => prev + 1);
  }, [currentIndex, lastMathStep]);

  const nodes = useMemo(() => {
    return queueArray.map((song, i) => {
      const angle = (i * 2 * Math.PI) / capacity - Math.PI / 2;
      const x = CENTER + RING_RADIUS * Math.cos(angle);
      const y = CENTER + RING_RADIUS * Math.sin(angle);

      const badgeRadius = RING_RADIUS + 46;
      const badgeX = CENTER + badgeRadius * Math.cos(angle);
      const badgeY = CENTER + badgeRadius * Math.sin(angle);

      const gapAngle = Math.min(0.24, Math.PI / (capacity * 1.45));
      const nextAngle = ((i + 1) * 2 * Math.PI) / capacity - Math.PI / 2;
      const a1 = angle + gapAngle;
      const a2 = nextAngle - gapAngle;

      const arcStartX = CENTER + RING_RADIUS * Math.cos(a1);
      const arcStartY = CENTER + RING_RADIUS * Math.sin(a1);
      const arcEndX = CENTER + RING_RADIUS * Math.cos(a2);
      const arcEndY = CENTER + RING_RADIUS * Math.sin(a2);

      const isWrapEdge = i === capacity - 1;

      return {
        index: i,
        song,
        x,
        y,
        leftPct: (x / VIEWBOX_SIZE) * 100,
        topPct: (y / VIEWBOX_SIZE) * 100,
        badgeLeftPct: (badgeX / VIEWBOX_SIZE) * 100,
        badgeTopPct: (badgeY / VIEWBOX_SIZE) * 100,
        arcPath: `M ${arcStartX} ${arcStartY} A ${RING_RADIUS} ${RING_RADIUS} 0 0 1 ${arcEndX} ${arcEndY}`,
        isFront: i === front,
        isRear: i === rear,
        isCurrent: i === currentIndex,
        isEmpty: song === null,
        isWrapEdge
      };
    });
  }, [queueArray, capacity, front, rear, currentIndex]);

  // Angle in degrees for the sweeping laser beam (0 deg = top / slot 0)
  const beamRotationDeg = currentIndex >= 0 ? (currentIndex * 360) / capacity : 0;
  const isWrapAround = lastMathStep?.operation === 'WRAP_AROUND';

  // Full circular SVG path for orbiting particle animation
  const orbitPath = `M ${CENTER} ${CENTER - RING_RADIUS} A ${RING_RADIUS} ${RING_RADIUS} 0 1 1 ${CENTER - 0.01} ${CENTER - RING_RADIUS} Z`;

  const activeSlotSong =
    currentIndex >= 0 && currentIndex < queueArray.length ? queueArray[currentIndex] : null;

  return (
    <section className="w-full studio-panel rounded-3xl p-6 flex flex-col justify-between gap-4 overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
            <Radio className={`w-4 h-4 ${isPlaying ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-sm font-bold text-slate-100 tracking-tight">
                Circular Ring Buffer
              </h3>
              {isWrapAround && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/35 rounded-full animate-pulse">
                  <RotateCw className="w-3 h-3" />
                  WRAP-AROUND
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              {size} occupied · {capacity - size} free slots
            </p>
          </div>
        </div>

        {/* Quick O(1) Queue Mutation Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onDequeueFront}
            disabled={size === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 disabled:opacity-35 transition-colors"
            title="Dequeue FRONT element in O(1)"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Dequeue Front</span>
          </button>
          <button
            onClick={onOpenAddModal}
            disabled={size >= capacity}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-semibold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/25 disabled:opacity-35 transition-colors"
            title="Enqueue to REAR in O(1)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Enqueue</span>
          </button>
        </div>
      </div>

      {/* Responsive Orbital Ring Stage */}
      <div className="relative w-full max-w-[440px] aspect-square mx-auto flex items-center justify-center my-1">
        <svg
          className="w-full h-full absolute inset-0 pointer-events-none"
          viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        >
          <defs>
            {/* Radial Laser Spotlight Cone Gradient */}
            <linearGradient id="beam-cone" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={isWrapAround ? '#f59e0b' : '#22d3ee'} stopOpacity="0.04" />
              <stop offset="70%" stopColor={isWrapAround ? '#f59e0b' : '#22d3ee'} stopOpacity="0.22" />
              <stop offset="100%" stopColor={isWrapAround ? '#fbbf24' : '#38bdf8'} stopOpacity="0.55" />
            </linearGradient>

            <radialGradient id="particle-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="45%" stopColor="#22d3ee" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </radialGradient>

            <marker
              id="ring-arrow"
              markerWidth="7"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 7 3, 0 6" fill="#38bdf8" fillOpacity="0.75" />
            </marker>
            <marker
              id="wrap-arrow"
              markerWidth="7"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 7 3, 0 6" fill="#f59e0b" fillOpacity="0.95" />
            </marker>
          </defs>

          {/* Outer Radar Guide Rings */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS + 26}
            fill="none"
            stroke="rgba(148, 163, 184, 0.05)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(148, 163, 184, 0.12)"
            strokeWidth="1.5"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS - 36}
            fill="none"
            stroke="rgba(56, 189, 248, 0.06)"
            strokeWidth="1"
          />

          {/* Rotating Pointer Spotlight Beam targeting currentIndex */}
          {currentIndex >= 0 && (
            <g
              style={{
                transform: `rotate(${beamRotationDeg}deg)`,
                transformOrigin: `${CENTER}px ${CENTER}px`,
                transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            >
              <polygon
                points={`${CENTER},${CENTER} ${CENTER - 28},${CENTER - RING_RADIUS + 20} ${CENTER + 28},${CENTER - RING_RADIUS + 20}`}
                fill="url(#beam-cone)"
              />
              <line
                x1={CENTER}
                y1={CENTER}
                x2={CENTER}
                y2={CENTER - RING_RADIUS + 26}
                stroke={isWrapAround ? '#fbbf24' : '#38bdf8'}
                strokeWidth="1.8"
                strokeOpacity="0.75"
                strokeDasharray="4 3"
              />
            </g>
          )}

          {/* Curved Directional Arcs Between Slots */}
          {nodes.map((node) => (
            <path
              key={`arc-${node.index}`}
              d={node.arcPath}
              fill="none"
              stroke={node.isWrapEdge ? '#f59e0b' : '#38bdf8'}
              strokeWidth={node.isWrapEdge ? '2.4' : '1.75'}
              strokeOpacity={
                node.isEmpty ? 0.16 : node.isWrapEdge ? (isWrapAround ? 1 : 0.78) : 0.55
              }
              strokeDasharray={node.isWrapEdge ? '5 4' : undefined}
              className={node.isWrapEdge ? 'animate-dash-flow' : undefined}
              markerEnd={node.isWrapEdge ? 'url(#wrap-arrow)' : 'url(#ring-arrow)'}
            />
          ))}

          {/* Orbiting Energy Particles flowing along Circular Ring */}
          {size > 0 && (
            <>
              <circle r="7" fill="url(#particle-glow)" opacity={isPlaying ? 0.95 : 0.45}>
                <animateMotion
                  dur={isPlaying ? '5s' : '10s'}
                  repeatCount="indefinite"
                  path={orbitPath}
                />
              </circle>
              <circle r="4.5" fill="url(#particle-glow)" opacity={isPlaying ? 0.75 : 0.3}>
                <animateMotion
                  dur={isPlaying ? '5s' : '10s'}
                  begin="-2.5s"
                  repeatCount="indefinite"
                  path={orbitPath}
                />
              </circle>
            </>
          )}
        </svg>

        {/* Center Core with Soundwave Ripples */}
        <div className="relative z-10 w-[36%] aspect-square flex items-center justify-center">
          {isPlaying && (
            <>
              <div className="absolute inset-0 rounded-full border border-cyan-400/35 animate-core-ripple pointer-events-none" />
              <div className="absolute inset-0 rounded-full border border-indigo-400/25 animate-core-ripple-delayed pointer-events-none" />
            </>
          )}

          <div className="relative w-full h-full rounded-full bg-slate-950/95 border border-white/[0.1] flex flex-col items-center justify-center p-3 text-center shadow-2xl">
            {currentSong ? (
              <>
                <div
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br ${currentSong.artworkGradient} flex items-center justify-center shadow-lg mb-1.5 ${
                    isPlaying ? 'ring-2 ring-cyan-300/60' : ''
                  }`}
                >
                  <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                </div>
                <p className="text-xs font-semibold text-slate-100 truncate max-w-[92%]" title={currentSong.title}>
                  {currentSong.title}
                </p>
                <p className="text-[10px] text-slate-400 truncate max-w-[85%]">
                  {currentSong.artist}
                </p>
                <span className="mt-1.5 px-2 py-0.5 text-[9px] font-mono font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded-full">
                  CURR #{currentIndex}
                </span>
              </>
            ) : (
              <div className="space-y-1">
                <p className="text-xs font-mono text-slate-500">EMPTY</p>
                <button
                  onClick={onOpenAddModal}
                  className="text-[10px] font-mono text-cyan-400 hover:underline"
                >
                  + Add Track
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Ring Slot Nodes & Radially Positioned Pointer Labels */}
        {nodes.map((node) => {
          const isSelected = node.isCurrent;
          const bgGradient = node.song?.artworkGradient || 'from-slate-800 to-slate-900';

          return (
            <React.Fragment key={`node-wrap-${node.index}`}>
              {(node.isFront || node.isRear) && (
                <div
                  style={{
                    left: `${node.badgeLeftPct}%`,
                    top: `${node.badgeTopPct}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  className="absolute z-30 flex items-center gap-1 pointer-events-none transition-all duration-300"
                >
                  {node.isFront && (
                    <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-cyan-400 text-slate-950 rounded-md shadow-md">
                      F
                    </span>
                  )}
                  {node.isRear && (
                    <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-rose-500 text-white rounded-md shadow-md">
                      R
                    </span>
                  )}
                </div>
              )}

              <div
                style={{
                  left: `${node.leftPct}%`,
                  top: `${node.topPct}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                className="absolute z-20 transition-all duration-300"
              >
                {/* Shockwave Ping on Active Slot Transition */}
                {isSelected && (
                  <span
                    key={`shock-${pulseKey}`}
                    className={`absolute inset-0 rounded-2xl border-2 pointer-events-none animate-shockwave ${
                      isWrapAround ? 'border-amber-400' : 'border-cyan-300'
                    }`}
                  />
                )}

                <button
                  onClick={() => !node.isEmpty && onSelectNode(node.index)}
                  disabled={node.isEmpty}
                  title={
                    node.song
                      ? `[${node.index}] ${node.song.title} — ${node.song.artist}`
                      : `[${node.index}] Empty Slot`
                  }
                  className={`relative flex flex-col items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-2xl transition-all duration-300 ${
                    node.isEmpty
                      ? 'bg-slate-950/70 border border-dashed border-slate-700/80 text-slate-600 cursor-default'
                      : isSelected
                      ? `bg-gradient-to-br ${bgGradient} text-white ring-2 ${
                          isWrapAround ? 'ring-amber-300 shadow-amber-500/40' : 'ring-cyan-300 shadow-cyan-500/40'
                        } shadow-xl scale-110`
                      : `bg-gradient-to-br ${bgGradient} text-slate-100 border border-white/15 hover:scale-105 hover:border-cyan-300/60 shadow-lg`
                  }`}
                >
                  <span
                    className={`absolute -bottom-1.5 -right-1.5 px-1.5 py-0.2 text-[9px] font-mono font-bold rounded-md ${
                      isSelected
                        ? isWrapAround
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-cyan-400 text-slate-950'
                        : node.isEmpty
                        ? 'bg-slate-900 text-slate-500 border border-slate-800'
                        : 'bg-slate-950/95 text-slate-200 border border-white/15'
                    }`}
                  >
                    {node.index}
                  </span>

                  {node.song ? (
                    <span className="text-[10px] font-semibold truncate max-w-[44px] px-0.5 leading-tight">
                      {node.song.title}
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono text-slate-600">NULL</span>
                  )}
                </button>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Active Slot Inspector & Live Formula Strip */}
      <div className="space-y-2.5">
        {activeSlotSong && (
          <div className="studio-subpanel rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                SLOT [{currentIndex}]
              </span>
              <span className="text-xs font-semibold text-slate-100 truncate">
                {activeSlotSong.title}
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline truncate">
                — {activeSlotSong.artist}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => onPlayNextNode(activeSlotSong)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 transition-colors"
                title="Enqueue to High Priority"
              >
                <Zap className="w-3 h-3" />
                <span>Priority</span>
              </button>
              <button
                onClick={() => onRemoveNode(currentIndex)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 transition-colors"
                title="Remove this slot"
              >
                <Trash2 className="w-3 h-3" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        )}

        {/* Legend & Live Step Equation */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm bg-cyan-400" />
              <span>F = Front ({front === -1 ? '—' : front})</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm bg-rose-500" />
              <span>R = Rear ({rear === -1 ? '—' : rear})</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-3 border-t-2 border-dashed border-amber-400" />
              <span>Wrap [{capacity - 1}→0]</span>
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-slate-400">
            <CornerDownRight className="w-3.5 h-3.5 text-cyan-400" />
            <code className="text-emerald-300 font-semibold">
              {lastMathStep ? lastMathStep.formula : `(curr + 1) % ${capacity}`}
            </code>
          </div>
        </div>
      </div>
    </section>
  );
};
