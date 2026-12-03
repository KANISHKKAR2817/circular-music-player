import React, { useEffect, useRef, useState } from 'react';
import { Song, QueueState } from '../types';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Heart,
  Disc3,
  Zap,
  AudioWaveform
} from 'lucide-react';
import { AudioService } from '../services/AudioService';

interface MusicPlayerProps {
  currentSong: Song | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  repeatMode: 'off' | 'song' | 'queue';
  onCycleRepeat: () => void;
  isFavorite: boolean;
  onToggleFavorite: (song: Song) => void;
  onPlayNext: (song: Song) => void;
  audioService: AudioService;
  queueState: QueueState;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  currentSong,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrevious,
  isShuffle,
  onToggleShuffle,
  repeatMode,
  onCycleRepeat,
  isFavorite,
  onToggleFavorite,
  onPlayNext,
  audioService,
  queueState
}) => {
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const radialCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Reset local timer display on track change
  useEffect(() => {
    setCurrentTime(audioService.getCurrentTime());
  }, [audioService, currentSong?.id]);

  // Sync audio playback timestamp
  useEffect(() => {
    audioService.setOnTimeUpdate((time) => {
      setCurrentTime(time);
    });
  }, [audioService]);

  // 60fps Dual Canvas Audio Visualizer (Radial Halo + Oscilloscope Waveform)
  useEffect(() => {
    let rafId = 0;
    let phase = 0;

    const renderFrame = () => {
      phase += isPlaying ? 0.065 : 0.018;
      const freqData = audioService.getFrequencyData();
      const waveData = audioService.getWaveformData();

      // 1. Radial Spectrum Ring around Vinyl
      const radialCanvas = radialCanvasRef.current;
      if (radialCanvas) {
        const ctx = radialCanvas.getContext('2d');
        if (ctx) {
          const size = 272;
          const dpr = window.devicePixelRatio || 1;
          if (radialCanvas.width !== size * dpr) {
            radialCanvas.width = size * dpr;
            radialCanvas.height = size * dpr;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, size, size);

          const cx = size / 2;
          const cy = size / 2;
          const innerR = 96;
          const barCount = 64;

          for (let i = 0; i < barCount; i++) {
            const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
            const bin = freqData[i % freqData.length] || 0;
            // Blend live FFT bin with subtle harmonic ripple so all 360° bars feel fluid
            const harmonic = isPlaying
              ? (Math.sin(phase * 2.1 + i * 0.45) * 0.5 + 0.5) * 14 +
                (Math.cos(phase * 1.3 - i * 0.25) * 0.5 + 0.5) * 8
              : (Math.sin(phase + i * 0.3) * 0.5 + 0.5) * 3;
            const barLen = isPlaying
              ? Math.min(38, 6 + (bin / 255) * 26 + harmonic)
              : 4 + harmonic;

            const x1 = cx + Math.cos(angle) * innerR;
            const y1 = cy + Math.sin(angle) * innerR;
            const x2 = cx + Math.cos(angle) * (innerR + barLen);
            const y2 = cy + Math.sin(angle) * (innerR + barLen);

            const ratio = i / barCount;
            const hue = 188 + Math.sin(ratio * Math.PI * 2 + phase * 0.5) * 35;
            ctx.strokeStyle = isPlaying
              ? `hsla(${hue}, 92%, 64%, ${0.45 + Math.min(0.55, barLen / 38)})`
              : 'rgba(56, 189, 248, 0.18)';
            ctx.lineWidth = 2.4;
            ctx.lineCap = 'round';

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }
      }

      // 2. Oscilloscope Waveform + Mirrored Frequency Strip
      const waveCanvas = waveCanvasRef.current;
      if (waveCanvas) {
        const ctx = waveCanvas.getContext('2d');
        if (ctx) {
          const width = waveCanvas.clientWidth || 320;
          const height = 56;
          const dpr = window.devicePixelRatio || 1;
          if (waveCanvas.width !== width * dpr) {
            waveCanvas.width = width * dpr;
            waveCanvas.height = height * dpr;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);

          // Subtle mirrored frequency bars in background
          const cols = 32;
          const colW = width / cols;
          for (let i = 0; i < cols; i++) {
            const val = freqData[i % freqData.length] || 0;
            const synthPulse = isPlaying
              ? (Math.sin(phase * 2.4 + i * 0.5) * 0.5 + 0.5) * 14
              : 2;
            const barH = isPlaying
              ? Math.min(height * 0.78, 4 + (val / 255) * 28 + synthPulse)
              : 3;

            const x = i * colW + colW * 0.25;
            const bw = Math.max(2, colW * 0.5);
            ctx.fillStyle = isPlaying
              ? 'rgba(56, 189, 248, 0.18)'
              : 'rgba(148, 163, 184, 0.09)';
            ctx.beginPath();
            ctx.roundRect(x, (height - barH) / 2, bw, barH, 2);
            ctx.fill();
          }

          // Glowing Sine / Live Oscilloscope Line
          const grad = ctx.createLinearGradient(0, 0, width, 0);
          grad.addColorStop(0, 'rgba(34, 211, 238, 0.15)');
          grad.addColorStop(0.25, '#22d3ee');
          grad.addColorStop(0.75, '#818cf8');
          grad.addColorStop(1, 'rgba(129, 140, 248, 0.15)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = isPlaying ? 2 : 1.2;
          ctx.shadowColor = isPlaying ? 'rgba(34, 211, 238, 0.6)' : 'transparent';
          ctx.shadowBlur = isPlaying ? 8 : 0;

          ctx.beginPath();
          const samples = 64;
          for (let i = 0; i < samples; i++) {
            const px = (i / (samples - 1)) * width;
            const sample = waveData[i % waveData.length] ?? 128;
            const normalized = (sample - 128) / 128;
            const organicWave = isPlaying
              ? Math.sin(phase * 3 + i * 0.28) * 6 + normalized * 18
              : Math.sin(phase + i * 0.16) * 2.2;
            const py = height / 2 + Math.max(-height * 0.42, Math.min(height * 0.42, organicWave));

            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [audioService, isPlaying]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    audioService.seek(val);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    audioService.setVolume(val);
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      audioService.setVolume(volume || 0.8);
    } else {
      setIsMuted(true);
      audioService.setVolume(0);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const duration = currentSong?.duration || 200;
  const progressPct = Math.min(100, Math.max(0, (currentTime / duration) * 100));
  const effectiveVolume = isMuted ? 0 : volume;

  return (
    <section className="w-full studio-panel rounded-3xl p-6 flex flex-col justify-between gap-5">
      {/* Top Header Strip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 rounded-full">
            <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            SLOT #{queueState.currentIndex === -1 ? '0' : queueState.currentIndex}
          </span>
          {currentSong?.priority === 'HIGH' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-full">
              <Zap className="w-3 h-3" />
              PRIORITY
            </span>
          )}
        </div>

        {currentSong && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPlayNext(currentSong)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/[0.07] hover:border-amber-500/30 text-slate-300 hover:text-amber-300 transition-colors text-xs font-medium"
              title="Push to High Priority Queue"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Play Next</span>
            </button>
            <button
              onClick={() => onToggleFavorite(currentSong)}
              className={`p-2 rounded-xl border transition-colors ${
                isFavorite
                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                  : 'bg-white/[0.04] text-slate-400 border-white/[0.07] hover:text-rose-300'
              }`}
              title="Toggle Favorite (Shortcut: F)"
              aria-label="Toggle favorite"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-400' : ''}`} />
            </button>
          </div>
        )}
      </div>

      {/* Turntable Vinyl + 60fps Radial Audio Canvas */}
      <div className="flex flex-col items-center text-center gap-3">
        <div className="relative flex items-center justify-center w-[272px] h-[272px]">
          {/* Reactive Glow Halo */}
          <div
            className={`absolute inset-8 rounded-full bg-gradient-to-tr ${
              currentSong?.artworkGradient || 'from-cyan-500 to-indigo-600'
            } opacity-25 blur-2xl transition-all duration-700 ${
              isPlaying ? 'animate-pulse-ring' : 'opacity-10'
            }`}
          />

          {/* 60fps Radial Spectrum Ring */}
          <canvas
            ref={radialCanvasRef}
            className="absolute inset-0 w-[272px] h-[272px] pointer-events-none"
            aria-hidden="true"
          />

          {/* Vinyl Platter */}
          <div className="relative w-44 h-44 rounded-full p-2.5 bg-slate-950/95 border border-white/[0.12] shadow-2xl flex items-center justify-center">
            <div
              className={`w-full h-full rounded-full bg-gradient-to-br ${
                currentSong?.artworkGradient || 'from-cyan-500 via-blue-600 to-indigo-900'
              } flex items-center justify-center relative overflow-hidden shadow-inner ${
                isPlaying ? 'animate-spin-vinyl' : 'animate-spin-paused'
              }`}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.24),transparent_55%)]" />
              <div className="absolute inset-2 border border-black/25 rounded-full" />
              <div className="absolute inset-5 border border-black/20 rounded-full" />
              <div className="absolute inset-8 border border-black/15 rounded-full" />
              <div className="absolute inset-11 border border-white/10 rounded-full" />

              <div className="w-11 h-11 rounded-full bg-slate-950 border-2 border-white/15 flex items-center justify-center z-10 shadow-lg">
                <Disc3 className="w-5 h-5 text-cyan-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Song Metadata & Live Oscilloscope Canvas */}
        <div className="w-full space-y-2.5">
          {currentSong ? (
            <>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-white truncate px-2">
                  {currentSong.title}
                </h2>
                <p className="text-sm font-medium text-cyan-300 mt-0.5 truncate">
                  {currentSong.artist}
                </p>
                <p className="text-xs text-slate-400 mt-1 truncate">
                  {currentSong.album} <span className="text-slate-600">·</span>{' '}
                  <span className="font-mono text-slate-400">{currentSong.genre}</span>
                </p>
              </div>

              {/* Oscilloscope + Spectrum Canvas */}
              <div className="studio-subpanel rounded-2xl px-3 py-1.5 relative overflow-hidden">
                <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 mb-0.5">
                  <span className="inline-flex items-center gap-1">
                    <AudioWaveform className="w-3 h-3 text-cyan-400" />
                    <span>LIVE WAVEFORM</span>
                  </span>
                  <span>{currentSong.synthFrequency || 440} Hz · {currentSong.synthPattern || 'synth'}</span>
                </div>
                <canvas
                  ref={waveCanvasRef}
                  className="w-full h-[56px] block"
                  aria-hidden="true"
                />
              </div>
            </>
          ) : (
            <div className="py-6 text-sm text-slate-500 font-mono">
              Queue is empty. Enqueue a track to start playback.
            </div>
          )}
        </div>
      </div>

      {/* Tactile Scrubber & Transport */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="relative h-2 w-full rounded-full bg-slate-800/90 overflow-visible group flex items-center">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-300 transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
            <div
              className="absolute w-3.5 h-3.5 rounded-full bg-white shadow-md shadow-cyan-500/40 border-2 border-cyan-400 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{ left: `${progressPct}%` }}
            />
            <input
              type="range"
              min="0"
              max={duration}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Seek track position"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.07]">
          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleShuffle}
              className={`p-2.5 rounded-xl border transition-all ${
                isShuffle
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                  : 'bg-white/[0.03] text-slate-400 border-white/[0.06] hover:text-slate-200'
              }`}
              title="Shuffle Circular Queue"
              aria-label="Shuffle queue"
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button
              onClick={onCycleRepeat}
              className={`p-2.5 rounded-xl border transition-all ${
                repeatMode !== 'off'
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                  : 'bg-white/[0.03] text-slate-400 border-white/[0.06] hover:text-slate-200'
              }`}
              title={`Repeat Mode: ${repeatMode}`}
              aria-label={`Repeat mode: ${repeatMode}`}
            >
              {repeatMode === 'song' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onPrevious}
              disabled={queueState.size === 0}
              className="p-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-100 border border-white/[0.08] transition-all active:scale-95 disabled:opacity-40"
              title="Previous: (curr - 1 + cap) % cap"
              aria-label="Previous track"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>

            <button
              onClick={onTogglePlay}
              disabled={!currentSong}
              className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-400 to-sky-300 hover:from-cyan-300 hover:to-sky-200 text-slate-950 shadow-xl shadow-cyan-500/25 transition-all hover:scale-[1.03] active:scale-95 disabled:opacity-40 flex items-center justify-center"
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={onNext}
              disabled={queueState.size === 0}
              className="p-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-100 border border-white/[0.08] transition-all active:scale-95 disabled:opacity-40"
              title="Next: (curr + 1) % cap"
              aria-label="Next track"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <div className="relative w-16 sm:w-20 h-1.5 rounded-full bg-slate-800 flex items-center">
              <div
                className="h-full rounded-full bg-cyan-400"
                style={{ width: `${effectiveVolume * 100}%` }}
              />
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={effectiveVolume}
                onChange={handleVolumeChange}
                aria-label="Volume"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
