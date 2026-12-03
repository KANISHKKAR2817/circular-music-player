import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Song, QueueState, DSAMathStep, LogEntry, ActiveTab, PriorityLevel } from './types';
import { CircularQueue } from './dataStructures/CircularQueue';
import { Stack } from './dataStructures/Stack';
import { PriorityQueue } from './dataStructures/PriorityQueue';
import { SongHashMap } from './dataStructures/SongHashMap';
import { SAMPLE_SONGS } from './data/sampleSongs';
import { AudioService } from './services/AudioService';
import { StorageService } from './services/StorageService';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { MusicPlayer } from './components/MusicPlayer';
import { CircularQueueVisualizer } from './components/CircularQueueVisualizer';
import { DSAModePanel } from './components/DSAModePanel';
import { Playlist } from './components/Playlist';
import { StackPanel } from './components/StackPanel';
import { PriorityQueuePanel } from './components/PriorityQueuePanel';
import { OperationLog } from './components/OperationLog';
import { ComplexityPanel } from './components/ComplexityPanel';
import { AddSongModal } from './components/AddSongModal';
import { HowItWorksGuide } from './components/HowItWorksGuide';
import { PresentationModeModal } from './components/PresentationModeModal';
import { ToastContainer, ToastMessage } from './components/ToastContainer';
import { MiniPlayerBar } from './components/MiniPlayerBar';

export const App: React.FC = () => {
  // Persistent Singletons / Refs
  const audioService = useRef(new AudioService()).current;
  const cqRef = useRef(new CircularQueue(StorageService.getCapacity()));
  const stackRef = useRef(new Stack<Song>(20));
  const pqRef = useRef(new PriorityQueue());
  const hashMapRef = useRef(new SongHashMap());
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const demoTimersRef = useRef<number[]>([]);

  // Reactive State
  const [activeTab, setActiveTab] = useState<ActiveTab>('player');
  const [isDsaMode, setIsDsaMode] = useState<boolean>(false);
  const [isVivaMode, setIsVivaMode] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  const [queueState, setQueueState] = useState<QueueState>(cqRef.current.getState());
  const [queueArray, setQueueArray] = useState<(Song | null)[]>(cqRef.current.getArray());
  const [currentSong, setCurrentSong] = useState<Song | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'song' | 'queue'>('queue');
  const [isShuffle, setIsShuffle] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lastMathStep, setLastMathStep] = useState<DSAMathStep | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(StorageService.getFavorites());

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const updateAllStates = useCallback(() => {
    setQueueState(cqRef.current.getState());
    setQueueArray(cqRef.current.getArray());
  }, []);

  const addLog = useCallback((
    type: LogEntry['type'],
    message: string,
    detail?: string,
    codeSnippet?: string
  ) => {
    const newLog: LogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
      detail,
      codeSnippet
    };
    setLogs(prev => [newLog, ...prev.slice(0, 49)]);
  }, []);

  const addToast = useCallback((type: ToastMessage['type'], title: string, detail?: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: ToastMessage = { id, type, title, detail };
    setToasts(prev => [...prev.slice(-2), newToast]);
    window.setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4200);
  }, []);

  const pushToHistory = useCallback((song: Song) => {
    stackRef.current.push(song);
    StorageService.saveRecentlyPlayed(stackRef.current.getRawItems());
  }, []);

  // Initialize Data Structures on mount
  useEffect(() => {
    const savedSongs = StorageService.getQueueSongs();
    const songsToLoad = savedSongs && savedSongs.length > 0 ? savedSongs : SAMPLE_SONGS.slice(0, 8);

    cqRef.current.loadSongs(songsToLoad);
    SAMPLE_SONGS.forEach(song => hashMapRef.current.insert(song));
    songsToLoad.forEach(song => hashMapRef.current.insert(song));

    const savedHistory = StorageService.getRecentlyPlayed();
    savedHistory.forEach(s => stackRef.current.push(s));

    updateAllStates();

    const initialCurrent = cqRef.current.getCurrentSong();
    if (initialCurrent) {
      setCurrentSong(initialCurrent);
    }

    addLog('SYSTEM', 'Smart Circular Queue initialized', `Allocated ${cqRef.current.getCapacity()} contiguous array slots.`);

    return () => {
      demoTimersRef.current.forEach(t => window.clearTimeout(t));
    };
  }, [addLog, updateAllStates]);

  const handleTogglePlay = useCallback(() => {
    if (!currentSong) {
      const first = cqRef.current.getCurrentSong();
      if (first) {
        setCurrentSong(first);
        audioService.play(first);
        setIsPlaying(true);
        pushToHistory(first);
      }
      return;
    }

    if (isPlaying) {
      audioService.pause();
      setIsPlaying(false);
      addLog('TRAVERSAL', 'Playback paused', `Track: "${currentSong.title}"`);
    } else {
      audioService.play(currentSong);
      setIsPlaying(true);
      pushToHistory(currentSong);
      addLog('TRAVERSAL', 'Playback resumed', `Track: "${currentSong.title}"`);
    }
  }, [addLog, audioService, currentSong, isPlaying, pushToHistory]);

  const handleNext = useCallback((autoTriggered: boolean = false) => {
    // 1. Check Priority Queue first
    const priorityItem = pqRef.current.dequeue();
    if (priorityItem) {
      const pSong = priorityItem.song;
      setCurrentSong(pSong);
      audioService.play(pSong);
      setIsPlaying(true);
      pushToHistory(pSong);

      addLog(
        'PRIORITY',
        `Preempted queue with High Priority track`,
        `"${pSong.title}" dequeued ahead of circular order.`,
        `priorityQueue.dequeue() -> "${pSong.title}"`
      );
      addToast('priority', 'Playing Priority Track', `"${pSong.title}" from Priority Queue`);
      updateAllStates();
      return;
    }

    // 2. Normal Circular Queue Traversal
    const prevIdx = cqRef.current.getCurrentIndex();
    const res = cqRef.current.next();
    if (res.nextSong) {
      setCurrentSong(res.nextSong);
      if (isPlaying || autoTriggered) {
        audioService.play(res.nextSong);
        setIsPlaying(true);
      } else {
        audioService.resetTime();
      }

      pushToHistory(res.nextSong);

      const mathStep: DSAMathStep = {
        operation: res.wrapped ? 'WRAP_AROUND' : 'NEXT',
        formula: `(${prevIdx} + 1) % ${cqRef.current.getCapacity()} = ${res.nextIndex}`,
        variables: { currentIndex: prevIdx, capacity: cqRef.current.getCapacity() },
        resultIndex: res.nextIndex,
        description: res.wrapped
          ? `Wrapped from slot #${prevIdx} back to slot #${res.nextIndex} via modulo arithmetic.`
          : `Stepped forward from slot #${prevIdx} to slot #${res.nextIndex} in O(1) time.`
      };
      setLastMathStep(mathStep);

      addLog(
        'TRAVERSAL',
        res.wrapped ? `WRAP-AROUND -> Slot #${res.nextIndex}` : `NEXT -> Slot #${res.nextIndex}`,
        `Now Playing: "${res.nextSong.title}" by ${res.nextSong.artist}`,
        `nextIndex = ${res.formula}`
      );

      if (res.wrapped) {
        addToast(
          'wrap',
          'Queue Wrapped Around -> Index #0',
          `Modulo arithmetic looped seamlessly from slot #${prevIdx} to #${res.nextIndex}.`
        );
        confetti({ particleCount: 55, spread: 68, origin: { y: 0.72 } });
      }

      updateAllStates();
    }
  }, [addLog, addToast, audioService, isPlaying, pushToHistory, updateAllStates]);

  const handlePrevious = useCallback(() => {
    const prevIdx = cqRef.current.getCurrentIndex();
    const res = cqRef.current.previous();
    if (res.prevSong) {
      setCurrentSong(res.prevSong);
      if (isPlaying) {
        audioService.play(res.prevSong);
      } else {
        audioService.resetTime();
      }

      pushToHistory(res.prevSong);

      const mathStep: DSAMathStep = {
        operation: 'PREVIOUS',
        formula: `(${prevIdx} - 1 + ${cqRef.current.getCapacity()}) % ${cqRef.current.getCapacity()} = ${res.prevIndex}`,
        variables: { currentIndex: prevIdx, capacity: cqRef.current.getCapacity() },
        resultIndex: res.prevIndex,
        description: `Stepped backward from slot #${prevIdx} to slot #${res.prevIndex}.`
      };
      setLastMathStep(mathStep);

      addLog(
        'TRAVERSAL',
        `PREVIOUS -> Slot #${res.prevIndex}`,
        `Now Playing: "${res.prevSong.title}"`,
        `prevIndex = ${res.formula}`
      );

      updateAllStates();
    }
  }, [addLog, audioService, isPlaying, pushToHistory, updateAllStates]);

  // Audio Auto-Advance On Song End
  useEffect(() => {
    audioService.setOnEnded(() => {
      if (repeatMode === 'song' && currentSong) {
        audioService.resetTime();
        audioService.play(currentSong);
      } else {
        handleNext(true);
      }
    });
  }, [audioService, currentSong, handleNext, repeatMode]);

  const handleEnqueue = useCallback((song: Song, priority: PriorityLevel = 'NORMAL') => {
    if (priority === 'HIGH') {
      pqRef.current.enqueue(song, 'HIGH');
      addLog('PRIORITY', `Enqueued High Priority track`, `Song: "${song.title}"`, `priorityQueue.enqueue("${song.title}", HIGH)`);
      addToast('priority', 'Added to Priority Queue', `"${song.title}" will play next`);
    } else {
      const res = cqRef.current.enqueue(song);
      if (res.success) {
        hashMapRef.current.insert(song);
        StorageService.saveQueueSongs(cqRef.current.getActiveQueue().map(i => i.song));

        if (!currentSong) {
          setCurrentSong(song);
        }

        addLog(
          'ENQUEUE',
          `ENQUEUE "${song.title}" -> Slot #${res.index}`,
          `Rear pointer moved to #${res.index} (${cqRef.current.getSize()}/${cqRef.current.getCapacity()} filled)`,
          `rear = (rear + 1) % ${cqRef.current.getCapacity()} -> ${res.index}`
        );
        addToast('enqueue', 'Enqueued to Circular Queue', `"${song.title}" placed at slot #${res.index}`);
      } else {
        addToast('info', 'Circular Queue Full', `Capacity (${cqRef.current.getCapacity()} slots) reached. Dequeue a song first.`);
      }
    }

    updateAllStates();
  }, [addLog, addToast, currentSong, updateAllStates]);

  const handleDequeueFront = useCallback(() => {
    const res = cqRef.current.dequeue();
    if (res.song) {
      StorageService.saveQueueSongs(cqRef.current.getActiveQueue().map(i => i.song));
      addLog(
        'DEQUEUE',
        `DEQUEUE FRONT -> Removed "${res.song.title}" from Slot #${res.dequeuedIndex}`,
        `Front pointer advanced to #${cqRef.current.getFront()} (${cqRef.current.getSize()}/${cqRef.current.getCapacity()} filled)`,
        `front = (front + 1) % ${cqRef.current.getCapacity()}`
      );
      addToast('dequeue', 'Dequeued Front Song', `Removed "${res.song.title}" from slot #${res.dequeuedIndex}`);

      if (cqRef.current.isEmpty()) {
        setCurrentSong(null);
        audioService.pause();
        setIsPlaying(false);
      } else {
        const curr = cqRef.current.getCurrentSong();
        if (curr) setCurrentSong(curr);
      }
      updateAllStates();
    } else {
      addToast('info', 'Circular Queue Empty', 'Nothing to dequeue.');
    }
  }, [addLog, addToast, audioService, updateAllStates]);

  const handleRemoveSong = useCallback((index: number) => {
    const res = cqRef.current.removeAtIndex(index);
    if (res.success && res.song) {
      StorageService.saveQueueSongs(cqRef.current.getActiveQueue().map(i => i.song));

      addLog(
        'DEQUEUE',
        `Removed "${res.song.title}" from Slot #${index}`,
        `Queue Size: ${cqRef.current.getSize()}/${cqRef.current.getCapacity()}`
      );
      addToast('dequeue', 'Song Removed', `Cleared "${res.song.title}" from slot #${index}`);

      if (cqRef.current.isEmpty()) {
        setCurrentSong(null);
        audioService.pause();
        setIsPlaying(false);
      } else {
        const curr = cqRef.current.getCurrentSong();
        if (curr) setCurrentSong(curr);
      }
    }
    updateAllStates();
  }, [addLog, addToast, audioService, updateAllStates]);

  const handleSelectNode = useCallback((index: number) => {
    if (cqRef.current.setCurrentIndex(index)) {
      const song = cqRef.current.getCurrentSong();
      if (song) {
        setCurrentSong(song);
        audioService.play(song);
        setIsPlaying(true);
        pushToHistory(song);
        addLog('TRAVERSAL', `Selected Slot #${index}`, `Now Playing: "${song.title}"`);
      }
      updateAllStates();
    }
  }, [addLog, audioService, pushToHistory, updateAllStates]);

  const handleShuffle = useCallback(() => {
    cqRef.current.shuffleActive();
    const curr = cqRef.current.getCurrentSong();
    if (curr) setCurrentSong(curr);
    setIsShuffle(prev => !prev);
    addLog('SYSTEM', 'Circular Queue shuffled', 'Fisher-Yates shuffle applied across active slots.');
    addToast('info', 'Queue Shuffled', 'Track order randomized inside existing ring slots.');
    updateAllStates();
  }, [addLog, addToast, updateAllStates]);

  const handleResizeCapacity = useCallback((newCap: number) => {
    if (cqRef.current.resizeCapacity(newCap)) {
      StorageService.saveCapacity(newCap);
      addLog('SYSTEM', `Capacity resized to ${newCap}`, `Reallocated 1D array buffer to ${newCap} slots.`);
      addToast('info', 'Buffer Resized', `Circular Queue capacity updated to ${newCap} slots.`);
      updateAllStates();
    }
  }, [addLog, addToast, updateAllStates]);

  const handleToggleFavorite = useCallback((song: Song) => {
    setFavoriteIds(prev => {
      const exists = prev.includes(song.id);
      const updated = exists ? prev.filter(id => id !== song.id) : [...prev, song.id];
      StorageService.saveFavorites(updated);
      addToast('favorite', exists ? 'Removed from Favorites' : 'Saved to Favorites', song.title);
      return updated;
    });
  }, [addToast]);

  const handleRunDemoFlow = useCallback(() => {
    demoTimersRef.current.forEach(t => window.clearTimeout(t));
    demoTimersRef.current = [];

    addToast('wrap', 'Starting Viva Demo Sequence', 'Loading 4 tracks and stepping to demonstrate wrap-around.');
    setActiveTab('player');
    setIsDsaMode(true);

    cqRef.current.resizeCapacity(4);
    StorageService.saveCapacity(4);
    cqRef.current.loadSongs(SAMPLE_SONGS.slice(0, 4));
    updateAllStates();

    handleSelectNode(0);

    demoTimersRef.current.push(
      window.setTimeout(() => handleNext(true), 1100),
      window.setTimeout(() => handleNext(true), 2200),
      window.setTimeout(() => handleNext(true), 3300),
      window.setTimeout(() => {
        handleNext(true); // Index 3 -> 0 WRAP-AROUND!
        setIsVivaMode(true);
      }, 4400)
    );
  }, [addToast, handleNext, handleSelectNode, updateAllStates]);

  // Hash Search Results
  const searchResult = useMemo(() => {
    if (!searchQuery.trim()) return null;
    return hashMapRef.current.search(searchQuery);
  }, [searchQuery]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = ['INPUT', 'TEXTAREA'].includes(target.tagName);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === 'Escape') {
        if (searchQuery) setSearchQuery('');
        if (isAddModalOpen) setIsAddModalOpen(false);
        if (isVivaMode) setIsVivaMode(false);
        return;
      }

      if (isInput) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handlePrevious();
      } else if (e.key.toLowerCase() === 'd') {
        setIsDsaMode(prev => !prev);
      } else if (e.key.toLowerCase() === 'p') {
        setIsVivaMode(prev => !prev);
      } else if (e.key.toLowerCase() === 'f' && currentSong) {
        handleToggleFavorite(currentSong);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSong, handleNext, handlePrevious, handleToggleFavorite, handleTogglePlay, isAddModalOpen, isVivaMode, searchQuery]);

  return (
    <div className="relative min-h-screen bg-[#07090f] bg-studio-grid text-slate-100 flex flex-col selection:bg-cyan-400/30 selection:text-cyan-100">
      {/* Subtle Ambient Background Aura reacting to current track */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className={`absolute -top-48 left-1/4 w-[620px] h-[620px] rounded-full bg-gradient-to-br ${
            currentSong?.artworkGradient || 'from-cyan-500/20 via-blue-600/10 to-transparent'
          } opacity-[0.14] blur-[140px] transition-all duration-1000`}
        />
        <div className="absolute -bottom-48 right-1/5 w-[520px] h-[520px] rounded-full bg-indigo-600/10 blur-[140px]" />
      </div>

      {/* Top Studio Navbar with Floating Hash Search Popover */}
      <Navbar
        queueState={queueState}
        isDsaMode={isDsaMode}
        setIsDsaMode={setIsDsaMode}
        isVivaMode={isVivaMode}
        setIsVivaMode={setIsVivaMode}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchResult={searchResult}
        searchInputRef={searchInputRef}
        onPlaySearchSong={song => {
          const res = cqRef.current.enqueue(song);
          if (res.success) {
            handleSelectNode(res.index);
          } else {
            setCurrentSong(song);
            audioService.play(song);
            setIsPlaying(true);
            pushToHistory(song);
            addToast('info', 'Playing from Library', `Queue full — playing "${song.title}" directly.`);
          }
          setSearchQuery('');
        }}
        onEnqueueSearchSong={song => {
          handleEnqueue(song, 'NORMAL');
          setSearchQuery('');
        }}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onRunDemoFlow={handleRunDemoFlow}
      />

      {/* Main Workspace */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-5 gap-6">
        {/* Left Navigation & Memory Telemetry Rail */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          queueState={queueState}
          favoriteCount={favoriteIds.length}
          stackCount={stackRef.current.size()}
          priorityCount={pqRef.current.size()}
        />

        {/* Central Content Stage */}
        <main className={`flex-1 flex flex-col gap-6 min-w-0 ${activeTab !== 'player' && currentSong ? 'pb-24' : 'pb-6'}`}>
          {/* Collapsible DSA Memory Tape Inspector */}
          {isDsaMode && (
            <DSAModePanel
              queueArray={queueArray}
              queueState={queueState}
              lastMathStep={lastMathStep}
              onResizeCapacity={handleResizeCapacity}
              onSelectIndex={handleSelectNode}
            />
          )}

          {/* Player & Circular Ring Tab */}
          {activeTab === 'player' && (
            <>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                <div className="xl:col-span-5 flex">
                  <MusicPlayer
                    currentSong={currentSong}
                    isPlaying={isPlaying}
                    onTogglePlay={handleTogglePlay}
                    onNext={() => handleNext()}
                    onPrevious={handlePrevious}
                    isShuffle={isShuffle}
                    onToggleShuffle={handleShuffle}
                    repeatMode={repeatMode}
                    onCycleRepeat={() => {
                      const modes: ('off' | 'song' | 'queue')[] = ['off', 'song', 'queue'];
                      const nextMode = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
                      setRepeatMode(nextMode);
                    }}
                    isFavorite={currentSong ? favoriteIds.includes(currentSong.id) : false}
                    onToggleFavorite={handleToggleFavorite}
                    onPlayNext={song => handleEnqueue(song, 'HIGH')}
                    audioService={audioService}
                    queueState={queueState}
                  />
                </div>

                <div className="xl:col-span-7 flex">
                  <CircularQueueVisualizer
                    queueArray={queueArray}
                    queueState={queueState}
                    currentSong={currentSong}
                    isPlaying={isPlaying}
                    lastMathStep={lastMathStep}
                    onSelectNode={handleSelectNode}
                    onRemoveNode={handleRemoveSong}
                    onPlayNextNode={song => handleEnqueue(song, 'HIGH')}
                    onDequeueFront={handleDequeueFront}
                    onOpenAddModal={() => setIsAddModalOpen(true)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <OperationLog logs={logs} onClearLogs={() => setLogs([])} />
                <ComplexityPanel />
              </div>
            </>
          )}

          {activeTab === 'playlist' && (
            <Playlist
              queueArray={queueArray}
              queueState={queueState}
              onSelectSong={handleSelectNode}
              onRemoveSong={handleRemoveSong}
              onDequeueFront={handleDequeueFront}
              onPlayNext={song => handleEnqueue(song, 'HIGH')}
              onToggleFavorite={handleToggleFavorite}
              favoriteIds={favoriteIds}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />
          )}

          {activeTab === 'history' && (
            <StackPanel
              stack={stackRef.current}
              onPlaySong={song => {
                const res = cqRef.current.enqueue(song);
                if (res.success) {
                  handleSelectNode(res.index);
                } else {
                  setCurrentSong(song);
                  audioService.play(song);
                  setIsPlaying(true);
                  pushToHistory(song);
                  addToast('info', 'Playing from History', `Queue full — playing "${song.title}" directly.`);
                }
              }}
              onPopStack={() => {
                const popped = stackRef.current.pop();
                StorageService.saveRecentlyPlayed(stackRef.current.getRawItems());
                updateAllStates();
                addLog('STACK', 'Popped top track from History Stack', popped ? `Removed "${popped.title}"` : undefined, 'historyStack.pop()');
                addToast('info', 'Popped History Stack', popped ? `Removed "${popped.title}"` : undefined);
              }}
              onClearStack={() => {
                stackRef.current.clear();
                StorageService.saveRecentlyPlayed([]);
                updateAllStates();
                addLog('STACK', 'Cleared History Stack', undefined, 'historyStack.clear()');
              }}
            />
          )}

          {activeTab === 'priority' && (
            <PriorityQueuePanel
              priorityQueue={pqRef.current}
              onPlaySong={song => {
                pqRef.current.remove(song.id);
                setCurrentSong(song);
                audioService.play(song);
                setIsPlaying(true);
                pushToHistory(song);
                updateAllStates();
              }}
              onRemovePriority={id => {
                pqRef.current.remove(id);
                updateAllStates();
              }}
            />
          )}

          {activeTab === 'dsa' && (
            <div className="space-y-6">
              <ComplexityPanel />
              <OperationLog logs={logs} onClearLogs={() => setLogs([])} />
            </div>
          )}

          {activeTab === 'guide' && (
            <HowItWorksGuide onRunDemoFlow={handleRunDemoFlow} />
          )}
        </main>
      </div>

      {/* Persistent Mini-Player when navigating away from Player view */}
      {activeTab !== 'player' && currentSong && (
        <MiniPlayerBar
          currentSong={currentSong}
          isPlaying={isPlaying}
          queueState={queueState}
          onTogglePlay={handleTogglePlay}
          onNext={() => handleNext()}
          onPrevious={handlePrevious}
          onOpenPlayer={() => setActiveTab('player')}
        />
      )}

      {/* Modals */}
      <AddSongModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onEnqueue={handleEnqueue}
        queueFull={queueState.size >= queueState.capacity}
      />

      <PresentationModeModal
        isOpen={isVivaMode}
        onClose={() => setIsVivaMode(false)}
        queueState={queueState}
        currentSong={currentSong}
        lastMathStep={lastMathStep}
        onNext={() => handleNext()}
        onPrevious={handlePrevious}
        onTogglePlay={handleTogglePlay}
        isPlaying={isPlaying}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={id => setToasts(prev => prev.filter(t => t.id !== id))} />
    </div>
  );
};
