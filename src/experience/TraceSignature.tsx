import { useEffect, useRef } from 'react';
import { useExperience } from './context';
import { interaction } from './interaction';
import { motionTokens } from './motionTokens';

const signature = 'TRACE REMAINS';

export function TraceSignature() {
  const ref = useRef<HTMLSpanElement>(null);
  const { pointer, reduced } = useExperience();

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced || !pointer || !('IntersectionObserver' in window)) return;
    let active = false;
    let opacity = 0;
    let x = 0;
    let y = 0;
    let unsubscribe: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      unsubscribe?.();
      if (!entry.isIntersecting) return;
      unsubscribe = interaction.subscribe((frame, dt) => {
        if (!active && opacity < 0.002) return;
        const weight = 1 - Math.exp(-dt / motionTokens.traceDecay);
        const target = active ? Math.min(0.42, frame.speed * 0.22 + frame.click * 0.12) : 0;
        opacity += (target - opacity) * weight;
        x += ((active ? -frame.vx * 9 : 0) - x) * weight;
        y += ((active ? -frame.vy * 9 : 0) - y) * weight;
        node.style.setProperty('--echo-x', `${Math.max(-18, Math.min(18, x))}px`);
        node.style.setProperty('--echo-y', `${Math.max(-12, Math.min(12, y))}px`);
        node.style.setProperty('--echo-opacity', opacity < 0.002 ? '0' : opacity.toFixed(3));
      });
    });
    const enter = (event: PointerEvent) => { active = event.pointerType !== 'touch'; };
    const leave = () => { active = false; };
    node.addEventListener('pointerenter', enter);
    node.addEventListener('pointerleave', leave);
    observer.observe(node);
    return () => {
      unsubscribe?.();
      observer.disconnect();
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointerleave', leave);
      node.style.removeProperty('--echo-opacity');
    };
  }, [pointer, reduced]);

  return <span className="trace-signature" ref={ref}>
    {signature}<span className="trace-echo" aria-hidden="true">{signature}</span>
  </span>;
}
