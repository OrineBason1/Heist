
class CyberSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying: boolean = false;
  private timerId: number | null = null;
  
  private nextNoteTime: number = 0;
  private scheduleAheadTime: number = 0.1; // seconds
  private lookahead: number = 25.0; // milliseconds
  private bpm: number = 90;
  private baseBpm: number = 90;
  private currentQuarterNote: number = 0;

  private init() {
    if (this.ctx) return;
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.masterGain.gain.value = 0.3; // Increased volume
  }

  public async start() {
    this.init();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (this.isPlaying) return;

    this.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime;
    this.currentQuarterNote = 0;
    this.scheduler();
  }

  private scheduler() {
    if (!this.isPlaying || !this.ctx) return;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.currentQuarterNote, this.nextNoteTime);
      this.advanceNote();
    }
    this.timerId = window.setTimeout(() => this.scheduler(), this.lookahead);
  }

  private advanceNote() {
    const secondsPerBeat = 60.0 / this.bpm;
    this.nextNoteTime += 0.25 * secondsPerBeat; // 16th notes
    this.currentQuarterNote++;
  }

  private scheduleNote(beat: number, time: number) {
    // Ambient chord progression: Am → F → G → Em
    const progression: Array<Array<number>> = [
      [220.00, 261.63, 329.63], // A3, C4, E4 (Am)
      [174.61, 220.00, 261.63], // F3, A3, C4 (F)
      [196.00, 246.94, 293.66], // G3, B3, D4 (G)
      [164.81, 246.94, 329.63], // E3, B3, E4 (Em)
    ];

    // Every two beats, play next chord pad
    if (beat % 8 === 0) {
      const chordIndex = Math.floor((beat / 8) % progression.length);
      this.createPadChord(progression[chordIndex], time, 1.8);
    }

    // Soft shimmer on off-beats
    if (beat % 4 === 2) {
      this.playTone(880.0, 0.08, 'sine', 0.06, time); // A5 ping
    }
  }

  private createOsc(freq: number, type: OscillatorType, volume: number, duration: number, time: number, filterFreq?: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq || freq * 6, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.5, time + duration);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + duration + 0.1);
  }

  private createNoise(volume: number, duration: number, time: number) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1000, time);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(time);
    noise.stop(time + duration + 0.1);
  }

  // Soft pad chord using detuned oscillators and gentle filter
  private createPadChord(freqs: number[], time: number, duration: number) {
    this.ensureInit();
    if (!this.ctx || !this.masterGain) return;

    const voiceCount = 3;
    const detunes = [-6, 0, 6];
    const t = time;

    for (let i = 0; i < freqs.length; i++) {
      for (let v = 0; v < voiceCount; v++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(freqs[i] * 4, t);
        filter.frequency.exponentialRampToValueAtTime(freqs[i] * 2, t + duration);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freqs[i], t);
        osc.detune.setValueAtTime(detunes[v], t);

        const vol = 0.05;
        gain.gain.setValueAtTime(0.0, t);
        gain.gain.linearRampToValueAtTime(vol, t + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(t);
        osc.stop(t + duration + 0.05);
      }
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public getContextState() {
    return this.ctx?.state || 'closed';
  }

  // --- SFX helpers and triggers ---
  private ensureInit() {
    if (!this.ctx || !this.masterGain) {
      this.init();
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.25, startTime?: number) {
    this.ensureInit();
    if (!this.ctx || !this.masterGain) return;

    const t = startTime ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  private playToneSequence(sequence: Array<{ freq: number; duration: number; type?: OscillatorType; volume?: number }>, gap = 0.02) {
    this.ensureInit();
    if (!this.ctx) return;
    let t = this.ctx.currentTime;
    for (const step of sequence) {
      this.playTone(step.freq, step.duration, step.type ?? 'sine', step.volume ?? 0.25, t);
      t += step.duration + gap;
    }
  }

  public playSuccess() {
    // Bright ascending triad
    this.playToneSequence([
      { freq: 523.25, duration: 0.10, type: 'triangle', volume: 0.22 }, // C5
      { freq: 659.25, duration: 0.10, type: 'triangle', volume: 0.22 }, // E5
      { freq: 783.99, duration: 0.12, type: 'triangle', volume: 0.24 }, // G5
      { freq: 1046.50, duration: 0.15, type: 'sine', volume: 0.26 }, // C6
    ], 0.03);
  }

  public playLevelUp() {
    // Short fanfare with slight detune
    this.playToneSequence([
      { freq: 392.00, duration: 0.10, type: 'square', volume: 0.20 }, // G4
      { freq: 587.33, duration: 0.10, type: 'square', volume: 0.22 }, // D5
      { freq: 784.00, duration: 0.12, type: 'square', volume: 0.24 }, // G5
      { freq: 1174.66, duration: 0.16, type: 'sine', volume: 0.26 }, // D6
    ], 0.025);
  }

  public setIntensity(level: number) {
    // level: 0-10 → scale tempo and volume
    const clamped = Math.max(0, Math.min(10, level));
    this.bpm = this.baseBpm + clamped * 8; // up to +80 BPM
    if (this.masterGain) {
      this.masterGain.gain.value = 0.22 + clamped * 0.02; // 0.22 .. 0.42
    }
  }
}

export const musicEngine = new CyberSynth();
