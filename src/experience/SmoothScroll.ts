import { useEffect } from 'react';

const listeners = new Set<() => void>();

export function connectScrollTracking(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void Promise.all([import('lenis'), import('gsap')]).then(([{ default: Lenis }, { gsap }]) => {
      if (cancelled) return;
      const scroll = new Lenis({ anchors: false, smoothWheel: true });
      const advance = (seconds: number) => { if (!document.hidden) scroll.raf(seconds * 1000); };
      scroll.on('scroll', () => listeners.forEach((listener) => listener()));
      gsap.ticker.add(advance);
      dispose = () => { gsap.ticker.remove(advance); scroll.destroy(); };
    }).catch(() => {});
    return () => { cancelled = true; dispose?.(); };
  }, [enabled]);
}
