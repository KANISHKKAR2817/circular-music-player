import React, { useEffect, useRef } from 'react';
import {
  Search,
  Plus,
  GraduationCap,
  Cpu,
  Music,
  Sparkles,
  X,
  Clock,
  Hash,
  Play,
  Disc3
} from 'lucide-react';
import { HashSearchResult, QueueState, Song } from '../types';

interface NavbarProps {
  queueState: QueueState;
  isDsaMode: boolean;
  setIsDsaMode: (val: boolean) => void;
  isVivaMode: boolean;
  setIsVivaMode: (val: boolean) => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  searchResult: HashSearchResult | null;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onPlaySearchSong: (song: Song) => void;
  onEnqueueSearchSong: (song: Song) => void;
  onOpenAddModal: () => void;
  onRunDemoFlow: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  queueState,
  isDsaMode,
  setIsDsaMode,
  isVivaMode,
  setIsVivaMode,
  searchQuery,
  setSearchQuery,
  searchResult,
  searchInputRef,
  onPlaySearchSong,
  onEnqueueSearchSong,
  onOpenAddModal,
  onRunDemoFlow
}) => {
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  // Close search popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchQuery &&
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchQuery, setSearchQuery]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#07090f]/80 backdrop-blur-xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
        {/* Brand Identity */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 border border-cyan-400/30 shadow-inner">
              <Disc3 className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-100">
                  Orbit<span className="text-cyan-400">Queue</span>
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 rounded-full">
                  {queueState.size}/{queueState.capacity}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Circular Queue Audio Console &amp; DSA Observatory
              </p>
            </div>
          </div>

          {/* Mobile Primary CTA */}
          <button
            onClick={onOpenAddModal}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Enqueue</span>
          </button>
        </div>

        {/* Center Command Search with Floating O(1) Hash Map Popover */}
        <div ref={searchContainerRef} className="relative w-full lg:max-w-md xl:max-w-lg order-3 lg:order-2">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 w-4 h-4 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tracks, artists, genres..."
              className="w-full bg-slate-900/80 text-sm text-slate-100 placeholder-slate-500 rounded-xl pl-10 pr-24 py-2 border border-white/[0.08] focus:outline-none focus:border-cyan-400/60 focus:bg-slate-900 focus:ring-2 focus:ring-cyan-400/15 transition-all"
            />
            <div className="absolute right-2.5 flex items-center gap-1.5">
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white/[0.05] border border-white/[0.08] rounded">
                  ⌘K
                </kbd>
              )}
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded">
                O(1)
              </span>
            </div>
          </div>

          {/* Floating Hash Map Lookup Results */}
          {searchResult && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 mt-2 studio-panel rounded-2xl p-4 z-50 border border-cyan-500/30 shadow-2xl animate-modal-in">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <Hash className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs font-semibold text-slate-200">
                    Hash Map Lookup
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    Bucket #{searchResult.bucketIndex}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Clock className="w-3 h-3" />
                    {searchResult.lookupTimeMs} ms
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    {searchResult.timeComplexity}
                  </span>
                </div>
              </div>

              {searchResult.matches.length > 0 ? (
                <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                  {searchResult.matches.map((song) => (
                    <div
                      key={`hash-match-${song.id}`}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08] transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${song.artworkGradient} flex items-center justify-center shrink-0`}>
                          <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-100 truncate">{song.title}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {song.artist} · {song.genre}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => onPlaySearchSong(song)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors"
                        >
                          Play
                        </button>
                        <button
                          onClick={() => onEnqueueSearchSong(song)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 transition-colors"
                        >
                          + Queue
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-4 text-center text-xs text-slate-400 font-mono">
                  No indexed songs matched &ldquo;{searchResult.query}&rdquo;
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 order-2 lg:order-3 overflow-x-auto no-scrollbar">
          {/* Segmented Mode Control */}
          <div
            className="inline-flex items-center p-1 rounded-xl bg-slate-900/90 border border-white/[0.08]"
            role="group"
            aria-label="Inspector Mode"
          >
            <button
              onClick={() => setIsDsaMode(false)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                !isDsaMode
                  ? 'bg-white/[0.12] text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>Studio</span>
            </button>
            <button
              onClick={() => setIsDsaMode(true)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isDsaMode
                  ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Toggle 1D Array Memory Tape (Shortcut: D)"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Memory</span>
            </button>
          </div>

          {/* Viva Presentation Mode */}
          <button
            onClick={() => setIsVivaMode(!isVivaMode)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${
              isVivaMode
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/20'
                : 'bg-amber-500/10 text-amber-300 border-amber-500/25 hover:bg-amber-500/20'
            }`}
            title="Presentation Mode (Shortcut: P)"
          >
            <GraduationCap className="w-4 h-4" />
            <span className="hidden sm:inline">Viva Mode</span>
          </button>

          {/* Auto Demo Flow */}
          <button
            onClick={onRunDemoFlow}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 hover:bg-indigo-500/20 transition-all"
            title="Auto-run wrap-around demonstration"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Demo</span>
          </button>

          {/* Primary Enqueue Action */}
          <button
            onClick={onOpenAddModal}
            className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Enqueue</span>
          </button>
        </div>
      </div>
    </header>
  );
};
