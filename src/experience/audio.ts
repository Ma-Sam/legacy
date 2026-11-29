import { synthesizeOpening, openingCues } from './openingScore';

export type Sound = 'menu-open' | 'menu-close' | 'product' | 'hover' | 'click' | 'route' | 'collection' | 'add' | 'success';

const masterGain = 0.48;
const tones: Record<Sound, [number, number, number]> = {
  'menu-open': [136, 220, 0.22], 'menu-close': [208, 90, 0.21], product: [186, 302, 0.16],
  hover: [650, 330, 0.055], click: [284, 128, 0.09], route: [130, 72, 0.28],
  collection: [196, 90, 0.17], add: [192, 320, 0.20], success: [220, 390, 0.24],
};

function priority(event: Sound) {
  return event === 'hover' ? 0 : event === 'click' ? 1 : 2;
}

export class AudioEngine {
  private context?: AudioContext;
  private output?: GainNode;
  private analyser?: AnalyserNode;
  private spectrum = new Uint8Array(128);
  private bandLevel(start: number, end: number) {
    let peak = 0;
    for (let i = start; i < end; i++) peak = Math.max(peak, this.spectrum[i]);
    return peak / 255;
  }

  readBands(frame: { bass: number; treble: number }) {
    const enabled = this.analyser && !this.hidden && !this.muted && this.context?.state === 'running';
    if (enabled) this.analyser?.getByteFrequencyData(this.spectrum);
    const bass = enabled ? this.bandLevel(0, 4) : 0;
    const treble = enabled ? this.bandLevel(5, 38) : 0;
    frame.bass += (bass - frame.bass) * 0.19;
    frame.treble += (treble - frame.treble) * 0.19;
  }

  private score?: AudioBuffer;
  private opening?: AudioBufferSourceNode;
  private openingClock?: () => number;
  private openingPlayed = false;
  private voice?: { source: OscillatorNode; priority: number };
  private queued?: { event: Sound; expires: number };
  private lastHover = -Infinity;
  private attached = false;
  private muted = false;
  private hidden = false;
  private closeTimer?: number;

  attach(muted: boolean) {
    clearTimeout(this.closeTimer);
    this.attached = true;
    this.muted = muted;
    this.hidden = document.hidden;
    this.updateGain();
    return () => {
      this.attached = false;
      this.queued = undefined;
      this.stopOpening();
      this.stopVoice();
      // StrictMode immediately reattaches the same engine. Close only on real disposal.
      this.closeTimer = window.setTimeout(() => {
        if (this.attached) return;
        const context = this.context;
        context?.removeEventListener('statechange', this.onDeviceState);
        this.output?.disconnect();
        this.analyser = undefined;
        this.context = undefined;
        this.output = undefined;
        this.score = undefined;
        void context?.close().catch(() => {});
      }, 0);
    };
  }

  /** Call directly from a trusted event so Web Audio observes its activation. */
  activate() {
    if (!this.attached || this.muted || this.hidden) return;
    const Context = window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    try {
      if (!this.context || this.context.state === 'closed') {
        this.context?.removeEventListener('statechange', this.onDeviceState);
        this.output?.disconnect();
        this.analyser = undefined;
        this.context = new Context();
        this.output = this.context.createGain();
        this.output.gain.value = masterGain;
        this.output.connect(this.context.destination);
        this.analyser = this.context.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.68;
        this.output.connect(this.analyser);
        this.context.addEventListener('statechange', this.onDeviceState);
      }
      const context = this.context;
      if (context.state !== 'running') {
        // A blocked autoplay promise may stay pending. A trusted gesture can retry it.
        void context.resume().then(this.renderReady, () => {});
      }
      this.renderReady();
    } catch {
      // A denied or unavailable audio device must leave the storefront usable.
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.updateGain();
    if (muted) {
      this.queued = undefined;
      this.stopOpening();
      this.stopVoice();
    } else {
      this.openingPlayed = false;
      this.activate();
    }
  }

  setHidden(hidden: boolean) {
    this.hidden = hidden;
    this.updateGain();
    if (hidden) {
      this.queued = undefined;
      if (this.opening) this.openingPlayed = false;
      this.stopOpening();
      this.stopVoice();
    } else {
      this.activate();
    }
  }

  registerOpening(readOffset: () => number) {
    this.stopOpening();
    this.openingClock = readOffset;
    this.openingPlayed = false;
    this.queued = undefined;
    this.renderReady();
    return () => {
      if (this.openingClock !== readOffset) return;
      this.openingClock = undefined;
      this.stopOpening();
    };
  }

  private updateGain() {
    if (!this.context || !this.output) return;
    const now = this.context.currentTime;
    this.output.gain.cancelScheduledValues(now);
    this.output.gain.setTargetAtTime(this.muted || this.hidden ? 0 : masterGain, now, 0.012);
  }

  private onDeviceState = () => {
    if (this.context?.state !== 'running') {
      if (this.opening) this.openingPlayed = false;
      this.stopOpening();
      this.stopVoice();
      return;
    }
    this.renderReady();
  };

  private renderReady = () => {
    if (!this.attached || this.hidden || this.muted || this.context?.state !== 'running') return;
    if (this.openingClock) {
      this.startOpening(this.openingClock);
      return;
    }
    const queued = this.queued;
    this.queued = undefined;
    if (queued && queued.expires > performance.now()) this.play(queued.event);
  };

  private startOpening(readOffset: () => number) {
    const context = this.context;
    if (!context || !this.output || this.openingPlayed || readOffset() >= openingCues.end) return;
    try {
      this.score ??= synthesizeOpening(context);
      const offset = Math.max(0, readOffset());
      if (offset >= openingCues.end) return;
      this.stopVoice();
      const source = context.createBufferSource();
      const envelope = context.createGain();
      const now = context.currentTime;
      source.buffer = this.score;
      source.connect(envelope);
      envelope.connect(this.output);
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime(1, now + 0.018);
      source.onended = () => {
        source.disconnect();
        envelope.disconnect();
        if (this.opening === source) this.opening = undefined;
      };
      source.start(now, offset);
      this.opening = source;
      this.openingPlayed = true;
    } catch {
      // A failed score has no effect on the interaction-sound path.
    }
  }

  private stopOpening() {
    this.opening?.stop();
    this.opening = undefined;
  }

  private stopVoice() {
    this.voice?.source.stop();
    this.voice = undefined;
  }

  play(event: Sound) {
    const context = this.context;
    if (!this.attached || this.muted || this.hidden || !context || !this.output || this.openingClock) return;
    const rank = priority(event);
    if (context.state !== 'running') {
      // Preserve the action that unlocked audio while the device starts rendering.
      if (rank && (!this.queued || rank >= priority(this.queued.event))) {
        this.queued = { event, expires: performance.now() + 1000 };
      }
      return;
    }
    if (this.voice && this.voice.priority > rank) return;
    if (event === 'hover') {
      if (this.voice || performance.now() - this.lastHover < 170) return;
      this.lastHover = performance.now();
    }
    this.stopVoice();
    const now = context.currentTime;
    const [start, end, duration] = tones[event];
    const source = context.createOscillator();
    const envelope = context.createGain();
    source.type = 'triangle';
    source.frequency.setValueAtTime(start, now);
    source.frequency.exponentialRampToValueAtTime(end, now + duration);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(event === 'hover' ? 0.085 : 0.24, now + 0.013);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(envelope);
    envelope.connect(this.output);
    source.onended = () => {
      source.disconnect();
      envelope.disconnect();
      if (this.voice?.source === source) this.voice = undefined;
    };
    source.start(now);
    source.stop(now + duration);
    this.voice = { source, priority: rank };
  }
}
