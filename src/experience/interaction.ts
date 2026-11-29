export interface InteractionFrame {
  x: number; y: number; vx: number; vy: number; speed: number; direction: number;
  scroll: number; scrollVelocity: number; scrollDirection: number;
  dragX: number; dragY: number; pressed: boolean;
  intensity: number; bass: number; treble: number; visible: boolean;
  width: number; height: number; fine: boolean; reduced: boolean; quality: number;
}

type FrameListener = (frame: InteractionFrame, dt: number) => void;

class InteractionEngine {
  readonly frame: InteractionFrame = {
    x: 0, y: 0, vx: 0, vy: 0, speed: 0, direction: 0,
    scroll: 0, scrollVelocity: 0, scrollDirection: 0, dragX: 0, dragY: 0, pressed: false,
    intensity: 0, bass: 0, treble: 0, visible: true, width: 1, height: 1, fine: false, reduced: false, quality: 1,
  };
  private listeners = new Set<FrameListener>();
  private raf = 0;
  private lastFrame = 0;
  private lastMove = 0;
  private lastScroll = 0;
  private y = 0;
  private origin = [0, 0];
  private readAudio?: (frame: InteractionFrame) => void;

  attach(readAudio: (frame: InteractionFrame) => void) {
    this.readAudio = readAudio;
    const { frame } = this;
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const resize = () => {
      frame.width = innerWidth;
      frame.height = innerHeight;
      frame.fine = fine.matches;
      frame.reduced = reduced.matches;
      frame.quality = innerWidth < 850 || (navigator.hardwareConcurrency || 4) < 6 ? 0.65 : 1;
      this.wake();
    };
    const pointer = (event: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(8, now - this.lastMove);
      frame.vx = this.lastMove ? (event.clientX - frame.x) / dt : 0;
      frame.vy = this.lastMove ? (event.clientY - frame.y) / dt : 0;
      frame.direction = Math.atan2(frame.vy, frame.vx);
      frame.x = event.clientX; frame.y = event.clientY;
      if (frame.pressed) {
        frame.dragX = frame.x - this.origin[0];
        frame.dragY = frame.y - this.origin[1];
      }
      this.lastMove = now;
      this.wake();
    };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      frame.pressed = true;
      this.origin = [event.clientX, event.clientY];
      frame.dragX = 0; frame.dragY = 0;
      pointer(event);
    };
    const up = () => { frame.pressed = false; this.wake(); };
    const scroll = () => {
      const now = performance.now();
      const delta = window.scrollY - this.y;
      frame.scrollVelocity = delta / Math.max(12, now - this.lastScroll);
      if (delta) frame.scrollDirection = Math.sign(delta);
      this.y = window.scrollY;
      this.lastScroll = now;
      this.wake();
    };
    const visibility = () => {
      frame.visible = !document.hidden;
      if (frame.visible) this.wake();
      else { up(); cancelAnimationFrame(this.raf); this.raf = 0; this.lastFrame = 0; }
    };
    this.y = window.scrollY;
    resize(); visibility();
    window.addEventListener('pointermove', pointer, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', up);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    fine.addEventListener('change', resize);
    reduced.addEventListener('change', resize);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(this.raf);
      this.raf = 0; this.lastFrame = 0; this.lastMove = 0;
      this.readAudio = undefined;
      window.removeEventListener('pointermove', pointer);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('blur', up);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      fine.removeEventListener('change', resize);
      reduced.removeEventListener('change', resize);
      document.removeEventListener('visibilitychange', visibility);
    };
  }

  subscribe(listener: FrameListener) {
    this.listeners.add(listener);
    this.wake();
    return () => { this.listeners.delete(listener); };
  }

  private wake() {
    if (!this.raf && this.listeners.size && this.frame.visible) this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    const frame = this.frame;
    if (!frame.visible || !this.listeners.size) { this.lastFrame = 0; return; }
    const dt = Math.min(34, now - (this.lastFrame || now - 16));
    this.lastFrame = now;
    const friction = Math.pow(0.87, dt / 16.67);
    frame.vx *= friction; frame.vy *= friction; frame.scrollVelocity *= friction;
    frame.speed = Math.hypot(frame.vx, frame.vy);
    frame.scroll = Math.min(1, Math.max(0, this.y / Math.max(1, document.documentElement.scrollHeight - frame.height)));
    frame.intensity += (Math.min(1, frame.speed * 0.27 + Math.abs(frame.scrollVelocity) * 0.16) - frame.intensity) * 0.16;
    this.readAudio?.(frame);
    for (const listener of this.listeners) listener(frame, dt / 1000);
    this.wake();
  };
}

export const interaction = new InteractionEngine();
