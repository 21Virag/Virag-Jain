import { REEL_BEAT_SEC, REEL_DURATION } from './timeline';

/**
 * Procedural Web Audio synthesizer & sound designer synchronized to the 15.00s 120 BPM showreel.
 * Produces tactile studio percussion, sub-bass impacts, transition risers, FM plucks,
 * and a warm harmonic resolve chord — both for live playback and MediaRecorder video export.
 */
export class ShowreelAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = true;
  private lastScheduledBeat = -1;
  private lastScheduledRiser = -1;
  private finalePlayed = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public resetTracking(currentTimeSec = 0) {
    this.lastScheduledBeat = Math.floor(currentTimeSec / REEL_BEAT_SEC) - 1;
    this.lastScheduledRiser = -1;
    this.finalePlayed = currentTimeSec > 12.6;
  }

  /**
   * Called each animation frame while playing to fire tightly beat-synced cues.
   */
  public syncToTime(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (timeSec < 0 || timeSec >= REEL_DURATION) return;

    const now = ctx.currentTime;
    const beatIdx = Math.floor(timeSec / REEL_BEAT_SEC);

    // Handle loop wrap-around
    if (beatIdx < this.lastScheduledBeat) {
      this.resetTracking(timeSec);
    }

    if (beatIdx > this.lastScheduledBeat && beatIdx < 30) {
      this.lastScheduledBeat = beatIdx;
      this.triggerBeatCue(ctx, this.masterGain, beatIdx, now);
    }

    // Trigger transition risers 0.32s before each act cut (2.5, 5.0, 7.5, 10.0, 12.5)
    const riserTimes = [2.18, 4.68, 7.18, 9.68, 12.18];
    for (let i = 0; i < riserTimes.length; i++) {
      if (timeSec >= riserTimes[i] && timeSec < riserTimes[i] + 0.12 && this.lastScheduledRiser !== i) {
        this.lastScheduledRiser = i;
        this.playWhooshRiser(ctx, this.masterGain, now, 0.34, i === 4 ? 0.24 : 0.18);
      }
    }

    if (timeSec >= 12.5 && !this.finalePlayed) {
      this.finalePlayed = true;
      this.playFinaleChord(ctx, this.masterGain, now);
    }
  }

  /**
   * Creates a live AudioStream containing the complete 15s soundtrack scheduled ahead
   * for MediaRecorder video export.
   */
  public createExportAudioStream(): { stream: MediaStream; stop: () => void } | null {
    const ctx = this.ensureContext();
    if (!ctx) return null;

    const dest = ctx.createMediaStreamDestination();
    this.streamDest = dest;
    const exportGain = ctx.createGain();
    exportGain.gain.value = 0.78;
    exportGain.connect(dest);

    const startTime = ctx.currentTime + 0.05;
    for (let beatIdx = 0; beatIdx < 30; beatIdx++) {
      this.triggerBeatCue(ctx, exportGain, beatIdx, startTime + beatIdx * REEL_BEAT_SEC);
    }

    const riserTimes = [2.18, 4.68, 7.18, 9.68, 12.18];
    for (let i = 0; i < riserTimes.length; i++) {
      this.playWhooshRiser(ctx, exportGain, startTime + riserTimes[i], 0.34, i === 4 ? 0.24 : 0.18);
    }

    this.playFinaleChord(ctx, exportGain, startTime + 12.5);

    return {
      stream: dest.stream,
      stop: () => {
        try {
          exportGain.disconnect();
        } catch {
          // ignore
        }
        this.streamDest = null;
      },
    };
  }

  private triggerBeatCue(ctx: AudioContext, dest: AudioNode, beatIdx: number, t: number) {
    // Act VI finale (beats 25..29 = 12.5s..15.0s): quiet resolve, just one gentle pulse at beat 25
    if (beatIdx >= 25) {
      if (beatIdx === 25) {
        this.playSubImpact(ctx, dest, t, 58, 0.42);
      }
      return;
    }

    const isActStart = beatIdx % 5 === 0;
    if (isActStart) {
      this.playSubImpact(ctx, dest, t, beatIdx === 15 ? 48 : 55, 0.48);
    } else if (beatIdx % 2 === 0) {
      this.playKick(ctx, dest, t, 0.34);
    } else {
      this.playCrispTick(ctx, dest, t, beatIdx >= 10 && beatIdx < 15 ? 0.24 : 0.16);
    }

    // Half-beat hi-hat groove in Acts II–V
    if (beatIdx >= 5 && beatIdx < 25) {
      this.playCrispTick(ctx, dest, t + REEL_BEAT_SEC * 0.5, 0.09);
    }

    // Rhythmic synth notes per act
    const notes: Record<number, number> = {
      1: 220, // A3
      2: 261.63, // C4
      3: 329.63, // E4
      5: 293.66, // D4
      7: 349.23, // F4
      8: 440, // A4
      10: 196, // G3
      11: 246.94, // B3
      12: 293.66, // D4
      13: 392, // G4
      15: 220, // A3
      17: 329.63, // E4
      18: 440, // A4
      19: 523.25, // C5
      20: 261.63, // C4
      22: 329.63, // E4
      23: 392, // G4
      24: 493.88, // B4
    };

    const freq = notes[beatIdx];
    if (freq) {
      this.playSynthPluck(ctx, dest, t, freq, beatIdx >= 15 ? 'triangle' : 'sawtooth', 0.14);
    }
  }

  private playSubImpact(ctx: AudioContext, dest: AudioNode, t: number, startFreq: number, vol: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq * 2.4, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(28, startFreq * 0.65), t + 0.32);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  private playKick(ctx: AudioContext, dest: AudioNode, t: number, vol: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  private playCrispTick(ctx: AudioContext, dest: AudioNode, t: number, vol: number) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5200, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t);
    src.stop(t + 0.055);
  }

  private playWhooshRiser(ctx: AudioContext, dest: AudioNode, t: number, dur: number, vol: number) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, t);
    filter.frequency.setValueAtTime(320, t);
    filter.frequency.exponentialRampToValueAtTime(4200, t + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + dur * 0.9);
    gain.gain.linearRampToValueAtTime(0.001, t + dur + 0.02);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t);
    src.stop(t + dur + 0.04);
  }

  private playSynthPluck(
    ctx: AudioContext,
    dest: AudioNode,
    t: number,
    freq: number,
    type: OscillatorType,
    vol: number
  ) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 6, t);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, t + 0.22);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  private playFinaleChord(ctx: AudioContext, dest: AudioNode, t: number) {
    // Warm editorial A-minor9 / C-major9 resolve chord
    const freqs = [220, 261.63, 329.63, 392.0, 493.88];
    for (let i = 0; i < freqs.length; i++) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freqs[i], t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, t);
      filter.frequency.exponentialRampToValueAtTime(520, t + 2.2);

      const peak = i === 0 ? 0.14 : 0.065;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.18 + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 2.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 2.4);
    }
  }

  public dispose() {
    if (this.streamDest) {
      this.streamDest = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;
    }
  }
}
