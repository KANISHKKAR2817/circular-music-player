import React, { useState } from 'react';
import { Song, PriorityLevel } from '../types';
import { SAMPLE_SONGS } from '../data/sampleSongs';
import { X, PlusCircle, Zap, Disc3, Sparkles } from 'lucide-react';

interface AddSongModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnqueue: (song: Song, priority: PriorityLevel) => void;
  queueFull?: boolean;
}

const ARTWORK_THEMES = [
  { label: 'Cyan Cyber', gradient: 'from-cyan-500 via-blue-600 to-indigo-900', freq: 440, pattern: 'synthwave' },
  { label: 'Midnight Violet', gradient: 'from-violet-600 via-purple-700 to-slate-900', freq: 523.25, pattern: 'chill' },
  { label: 'Solar Amber', gradient: 'from-amber-500 via-rose-600 to-purple-900', freq: 329.63, pattern: 'ambient' },
  { label: 'Emerald Synth', gradient: 'from-emerald-500 via-teal-700 to-slate-950', freq: 587.33, pattern: 'upbeat' },
  { label: 'Rose Neon', gradient: 'from-fuchsia-600 via-pink-600 to-blue-900', freq: 392, pattern: 'synthwave' }
] as const;

export const AddSongModal: React.FC<AddSongModalProps> = ({
  isOpen,
  onClose,
  onEnqueue,
  queueFull = false
}) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [duration, setDuration] = useState(210);
  const [genre, setGenre] = useState('Electronic');
  const [selectedThemeIndex, setSelectedThemeIndex] = useState(0);

  if (!isOpen) return null;

  const activeTheme = ARTWORK_THEMES[selectedThemeIndex];

  const handleSubmit = (priority: PriorityLevel) => {
    if (!title.trim() || !artist.trim()) return;

    const newSong: Song = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      artist: artist.trim(),
      album: album.trim() || 'Custom Single',
      duration: Math.max(15, Number(duration) || 180),
      genre: genre.trim() || 'Electronic',
      artworkGradient: activeTheme.gradient,
      synthFrequency: activeTheme.freq,
      synthPattern: activeTheme.pattern,
      priority
    };

    onEnqueue(newSong, priority);
    setTitle('');
    setArtist('');
    setAlbum('');
    onClose();
  };

  const handleQuickFill = (sample: Song) => {
    setTitle(sample.title);
    setArtist(sample.artist);
    setAlbum(sample.album);
    setDuration(sample.duration);
    setGenre(sample.genre);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg studio-panel rounded-3xl p-6 border border-white/[0.1] shadow-2xl space-y-5 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-100">
                Enqueue New Track
              </h3>
              <p className="text-xs text-slate-400">
                Insert at REAR pointer or preempt via Priority Queue
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/[0.06] text-slate-400 hover:text-slate-200 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Preset Chips */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Quick-fill preset</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {SAMPLE_SONGS.slice(5, 10).map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleQuickFill(sample)}
                className="shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-medium bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 border border-white/[0.07] transition-colors"
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Live Mini Preview */}
        <div className="studio-subpanel rounded-2xl p-3 flex items-center gap-3">
          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${activeTheme.gradient} flex items-center justify-center shrink-0 shadow-md`}>
            <Disc3 className="w-5 h-5 text-white/90" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-100 truncate">
              {title.trim() || 'Untitled Track'}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {artist.trim() || 'Unknown Artist'} · {genre || 'Electronic'}
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-400 shrink-0">
            {Math.floor((Number(duration) || 180) / 60)}:
            {((Number(duration) || 180) % 60).toString().padStart(2, '0')}
          </span>
        </div>

        {/* Form Inputs */}
        <div className="space-y-3.5 text-xs">
          <div>
            <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
              Track Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Cybernetic Starlight"
              autoFocus
              className="w-full bg-slate-950/70 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
                Artist *
              </label>
              <input
                type="text"
                value={artist}
                onChange={e => setArtist(e.target.value)}
                placeholder="e.g. Kairo"
                className="w-full bg-slate-950/70 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
                Album
              </label>
              <input
                type="text"
                value={album}
                onChange={e => setAlbum(e.target.value)}
                placeholder="e.g. Horizon 2099"
                className="w-full bg-slate-950/70 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
                Genre
              </label>
              <input
                type="text"
                value={genre}
                onChange={e => setGenre(e.target.value)}
                placeholder="Synthwave"
                className="w-full bg-slate-950/70 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
                Duration (secs)
              </label>
              <input
                type="number"
                value={duration}
                onChange={e => setDuration(Number(e.target.value))}
                min="15"
                max="600"
                className="w-full bg-slate-950/70 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-cyan-400/60"
              />
            </div>
          </div>

          {/* Theme Picker */}
          <div>
            <label className="block font-mono text-[11px] text-slate-400 mb-2">
              Artwork Gradient &amp; Synth Voice
            </label>
            <div className="grid grid-cols-5 gap-2">
              {ARTWORK_THEMES.map((theme, idx) => (
                <button
                  key={theme.label}
                  type="button"
                  onClick={() => setSelectedThemeIndex(idx)}
                  className={`h-9 rounded-xl bg-gradient-to-br ${theme.gradient} border-2 transition-all ${
                    selectedThemeIndex === idx
                      ? 'border-cyan-300 ring-2 ring-cyan-400/35 scale-105'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                  title={theme.label}
                />
              ))}
            </div>
          </div>
        </div>

        {queueFull && (
          <p className="text-[11px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2">
            Circular Queue is full. You can still enqueue to High Priority, or dequeue a slot first.
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-3 border-t border-white/[0.07]">
          <button
            onClick={() => handleSubmit('NORMAL')}
            disabled={!title.trim() || !artist.trim() || queueFull}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 transition-colors"
          >
            Add to Circular Queue
          </button>
          <button
            onClick={() => handleSubmit('HIGH')}
            disabled={!title.trim() || !artist.trim()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 transition-colors"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Play Next (Priority)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
