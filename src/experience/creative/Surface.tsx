import { useEffect, useRef } from 'react';
import { useExperience } from '../context';
import { interaction, type InteractionFrame } from '../interaction';

export interface StudyRenderer {
  render: (frame: InteractionFrame, dt: number, bounds: DOMRect) => void;
  dispose: () => void;
}

export type Study = 'fluid' | 'mark' | 'image' | 'cloth';

export function Surface({ study, className = '', source, label }: {
  study: Study; className?: string; source?: string; label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { reduced, pointer } = useExperience();
  useEffect(() => {
    const host = ref.current;
    if (!host || reduced || !pointer || !('IntersectionObserver' in window)) return;
    let visible = false;
    let cancelled = false;
    let loading = false;
    let renderer: StudyRenderer | undefined;
    let unsubscribe: (() => void) | undefined;
    const update = () => {
      unsubscribe?.();
      unsubscribe = undefined;
      if (!visible || document.hidden || !renderer) return;
      let elapsed = 0;
      unsubscribe = interaction.subscribe((frame, dt) => {
        elapsed += dt;
        if (elapsed < 1 / 34) return;
        const bounds = host.getBoundingClientRect();
        if (bounds.width && bounds.height) renderer?.render(frame, Math.min(elapsed, 0.05), bounds);
        elapsed = 0;
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
      if (!visible || loading) return;
      loading = true;
      const load = study === 'fluid'
        ? import('./fluid').then(({ createFluid }) => ({ create: createFluid }))
        : import('./studies').then(({ createStudy }) => ({ create: (node: HTMLElement) => createStudy(node, study, source) }));
      void load.then(({ create }) => {
        if (cancelled) return;
        renderer = create(host);
        if (renderer) host.dataset.active = 'true';
        update();
      }).catch(() => {});
    }, { threshold: 0.02 });
    observer.observe(host);
    document.addEventListener('visibilitychange', update);
    return () => {
      cancelled = true;
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      unsubscribe?.();
      renderer?.dispose();
      delete host.dataset.active;
    };
  }, [study, source, pointer, reduced]);

  return <div ref={ref} className={`creative-surface ${className}`} data-study={study}
    data-cursor={study === 'cloth' ? 'DRAG' : undefined} aria-hidden={!label} aria-label={label}
    role={label ? 'img' : undefined} data-lenis-prevent={study === 'cloth' ? true : undefined} />;
}
