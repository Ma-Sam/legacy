import { synthesizeOpening, openingCues } from './openingScore';

export type Sound = 'menu-open' | 'menu-close' | 'product' | 'hover' | 'click' | 'route' | 'collection' | 'add' | 'success';

const tones: Record<Sound, [number, number, number]> = {
  'menu-open': [92, 144, 0.22], 'menu-close': [144, 54, 0.21], product: [122, 188, 0.16],
  hover: [430, 164, 0.035],
  click: [174, 62, 0.08], route: [76, 40, 0.28], collection: [116, 62, 0.17],
  add: [96, 192, 0.2], success: [130, 260, 0.24],
};

export class AudioEngine {
  private context?: AudioContext;
  private output?: GainNode;
  private voice?: OscillatorNode;
  private lastHover = 0;
  private voiceUntil = 0;
  private enabled = false;
  private volume = 0.31;
  private opening?: AudioBufferSourceNode;
  private score?: AudioBuffer;
  private soundRequest = 0;

  async enable() {
    const request = ++this.soundRequest;
    if (!window.AudioContext) return false;
    try {
      this.context ??= new AudioContext();
      if (!this.output) {
        this.output = this.context.createGain();
        this.output.connect(this.context.destination);
      }
      this.setVolume(this.volume);
      await this.context.resume();
      if (request !== this.soundRequest || this.context.state !== 'running') return false;
      this.enabled = true;
      return true;
    } catch {
      return false;
    }
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.context && this.output) {
      this.output.gain.setTargetAtTime(volume, this.context.currentTime, 0.02);
    }
  }

  suspend() {
    if (this.context?.state === 'running') void this.context.suspend().catch(() => {});
  }

  resume() {
    return this.enabled ? this.context?.resume().catch(() => {}) : undefined;
  }

  mute() {
    this.soundRequest++;
    this.enabled = false;
    this.stopOpening();
    this.suspend();
  }

  startOpening(readOffset: () => number) {
    const ctx = this.context;
    if (!this.enabled || !ctx || ctx.state !== 'running' || !this.output || document.hidden) return;
    if (this.opening) return;
    this.score ??= synthesizeOpening(ctx);
    const offset = Math.max(0, readOffset());
    if (offset >= openingCues.end) return;
    this.voice?.stop();
    const source = ctx.createBufferSource();
    const envelope = ctx.createGain();
    source.buffer = this.score;
    source.connect(envelope);
    envelope.connect(this.output);
    envelope.gain.setValueAtTime(0, ctx.currentTime);
    envelope.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.018);
    this.opening = source;
    source.start(0, offset);
    source.onended = () => {
      source.disconnect();
      envelope.disconnect();
      if (this.opening === source) this.opening = undefined;
    };
  }

  stopOpening() {
    this.opening?.stop();
    this.opening = undefined;
  }

  play(event: Sound) {
    const ctx = this.context;
    if (!this.enabled || !ctx || ctx.state !== 'running' || !this.output || this.opening || document.hidden) return;
    const now = ctx.currentTime;
    if (event === 'hover') {
      if (performance.now() - this.lastHover < 140 || now < this.voiceUntil) return;
      this.lastHover = performance.now();
    }
    this.voice?.stop();
    const [start, end, duration] = tones[event];
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = event === 'hover' || event === 'click' ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(event === 'hover' ? 0.035 : 0.19, now + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(this.output);
    oscillator.start();
    oscillator.stop(now + duration);
    this.voice = oscillator;
    this.voiceUntil = now + duration;
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      if (this.voice === oscillator) this.voice = undefined;
    };
  }
}
