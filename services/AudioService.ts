
class AudioService {
  private audioCtx: AudioContext | null = null;

  init() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  private createOscillator(freq: number, startTime: number, duration: number, type: OscillatorType = 'sine') {
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    // Envelope to avoid clicks
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.5, startTime + 0.05);
    gain.gain.setValueAtTime(0.5, startTime + duration - 0.05);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  async playChallenge(freqA: number, freqB: number) {
    this.init();
    if (!this.audioCtx) return;

    const now = this.audioCtx.currentTime;
    
    // Play Sound A
    this.createOscillator(freqA, now, 1.0);
    
    // Silence for 0.5s, then Play Sound B
    this.createOscillator(freqB, now + 1.5, 1.0);

    return new Promise((resolve) => setTimeout(resolve, 2600));
  }

  playSuccess() {
    this.init();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    // C6 - E6 - G6 arpeggio (Happy sound)
    this.createOscillator(1046.50, now, 0.1, 'triangle');
    this.createOscillator(1318.51, now + 0.1, 0.1, 'triangle');
    this.createOscillator(1567.98, now + 0.2, 0.3, 'triangle');
  }

  playError() {
    this.init();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    // Low dissonant slide
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.5);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.5);
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }
}

export const audioService = new AudioService();
