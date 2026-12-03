import { Song } from '../types';

export class AudioService {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private synthOscillator: OscillatorNode | null = null;
  private harmonicOscillator: OscillatorNode | null = null;
  private lfoOscillator: OscillatorNode | null = null;
  private isPlaying: boolean = false;
  private volume: number = 0.8;
  private currentTime: number = 0;
  private duration: number = 200;
  private timer: number | null = null;
  private currentSong: Song | null = null;
  private onEndedCallback: (() => void) | null = null;
  private onTimeUpdateCallback: ((currentTime: number) => void) | null = null;

  constructor() {
    // Lazy initialize AudioContext on user interaction
  }

  private initAudioContext(): void {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();

      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);

      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public play(song: Song): void {
    this.initAudioContext();
    const isNewSong = this.currentSong?.id !== song.id;
    this.currentSong = song;
    this.duration = song.duration || 200;

    if (isNewSong) {
      this.currentTime = 0;
      if (this.onTimeUpdateCallback) {
        this.onTimeUpdateCallback(0);
      }
    }

    // Stop current synth oscillator if playing
    this.stopSynth();

    this.isPlaying = true;

    // Create melodic ambient synth voice with subtle harmonic & LFO shimmer
    if (this.audioCtx && this.masterGain) {
      const freq = song.synthFrequency || 440;
      const now = this.audioCtx.currentTime;

      this.synthOscillator = this.audioCtx.createOscillator();
      this.harmonicOscillator = this.audioCtx.createOscillator();
      this.lfoOscillator = this.audioCtx.createOscillator();

      // Set oscillator waveform based on pattern
      if (song.synthPattern === 'chill') {
        this.synthOscillator.type = 'triangle';
        this.harmonicOscillator.type = 'sine';
      } else if (song.synthPattern === 'upbeat') {
        this.synthOscillator.type = 'sawtooth';
        this.harmonicOscillator.type = 'triangle';
      } else if (song.synthPattern === 'ambient') {
        this.synthOscillator.type = 'sine';
        this.harmonicOscillator.type = 'sine';
      } else {
        this.synthOscillator.type = 'square';
        this.harmonicOscillator.type = 'sawtooth';
      }

      this.synthOscillator.frequency.setValueAtTime(freq, now);
      // Soft fifth harmonic for richer multi-band spectrum energy
      this.harmonicOscillator.frequency.setValueAtTime(freq * 1.5, now);

      const voiceGain = this.audioCtx.createGain();
      voiceGain.gain.setValueAtTime(0.18, now);

      const harmonicGain = this.audioCtx.createGain();
      harmonicGain.gain.setValueAtTime(0.08, now);

      // Low pass filter modulated by subtle LFO for warm movement
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);

      this.lfoOscillator.type = 'sine';
      this.lfoOscillator.frequency.setValueAtTime(song.synthPattern === 'upbeat' ? 3.2 : 1.4, now);
      const lfoGain = this.audioCtx.createGain();
      lfoGain.gain.setValueAtTime(600, now);

      this.lfoOscillator.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      this.synthOscillator.connect(voiceGain);
      this.harmonicOscillator.connect(harmonicGain);
      voiceGain.connect(filter);
      harmonicGain.connect(filter);
      filter.connect(this.masterGain);

      this.synthOscillator.start();
      this.harmonicOscillator.start();
      this.lfoOscillator.start();
    }

    // Start timer incrementing playback position
    if (this.timer) clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      if (this.isPlaying) {
        this.currentTime += 1;
        if (this.onTimeUpdateCallback) {
          this.onTimeUpdateCallback(this.currentTime);
        }

        if (this.currentTime >= this.duration) {
          this.currentTime = 0;
          if (this.onEndedCallback) {
            this.onEndedCallback();
          }
        }
      }
    }, 1000);
  }

  public pause(): void {
    this.isPlaying = false;
    this.stopSynth();
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public stopSynth(): void {
    const nodes = [this.synthOscillator, this.harmonicOscillator, this.lfoOscillator];
    nodes.forEach(node => {
      if (node) {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // ignore if already stopped
        }
      }
    });
    this.synthOscillator = null;
    this.harmonicOscillator = null;
    this.lfoOscillator = null;
  }

  public seek(seconds: number): void {
    this.currentTime = Math.max(0, Math.min(seconds, this.duration));
    if (this.onTimeUpdateCallback) {
      this.onTimeUpdateCallback(this.currentTime);
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentTime(): number {
    return this.currentTime;
  }

  public getDuration(): number {
    return this.duration;
  }

  public setOnEnded(callback: () => void): void {
    this.onEndedCallback = callback;
  }

  public setOnTimeUpdate(callback: (currentTime: number) => void): void {
    this.onTimeUpdateCallback = callback;
  }

  public resetTime(): void {
    this.currentTime = 0;
  }

  /**
   * Returns frequency data array for visualizer animation.
   */
  public getFrequencyData(): Uint8Array {
    if (!this.analyser || !this.isPlaying) {
      return new Uint8Array(64).fill(10);
    }
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  /**
   * Returns time-domain waveform samples for oscilloscope rendering.
   */
  public getWaveformData(): Uint8Array {
    if (!this.analyser || !this.isPlaying) {
      return new Uint8Array(64).fill(128);
    }
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(dataArray);
    return dataArray;
  }
}
