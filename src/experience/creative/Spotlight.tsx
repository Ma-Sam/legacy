import { useEffect, useRef, type ReactNode } from 'react';
import { interaction } from '../interaction';
import { useExperience } from '../context';

export function Spotlight({ image, alt, children, grid = false }: {
  image: string; alt: string; children?: ReactNode; grid?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const { pointer, reduced } = useExperience();
  useEffect(() => {
    const host = ref.current;
    if (!host || !pointer || reduced || !('IntersectionObserver' in window)) return;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      stop?.();
      if (!entry.isIntersecting) return;
      stop = interaction.subscribe((frame) => {
        const bounds = host.getBoundingClientRect();
        const x = (frame.x - bounds.left) / Math.max(1, bounds.width);
        const y = (frame.y - bounds.top) / Math.max(1, bounds.height);
        const inside = x > 0 && x < 1 && y > 0 && y < 1;
        host.style.setProperty('--spot-x', `${(inside ? x : .67) * 100}%`);
        host.style.setProperty('--spot-y', `${(inside ? y : .48) * 100}%`);
        host.style.setProperty('--spot-radius', `${18 + frame.intensity * 7 + frame.bass * 5}%`);
        host.style.setProperty('--grid-shift', `${frame.scrollVelocity * 9}px`);
      });
    });
    observer.observe(host);
    return () => { observer.disconnect(); stop?.(); };
  }, [pointer, reduced]);
  return <figure ref={ref} className={`creative-spotlight ${grid ? 'creative-warp-grid' : ''}`} data-cursor="REVEAL">
    <img src={image} alt={alt} data-zoom loading="lazy" width="1536" height="1024" />
    <img className="spotlight-layer" aria-hidden="true" src={image} alt="" loading="lazy" width="1536" height="1024" />
    {children}
  </figure>;
}
