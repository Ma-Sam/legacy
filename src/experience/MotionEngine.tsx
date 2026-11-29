import { connectScrollTracking } from './SmoothScroll';
import { useEffect, type RefObject } from 'react';
import { useExperience } from './context';

export function useStoryMotion(root: RefObject<HTMLElement | null>) {
  const { reduced, pointer } = useExperience();
  useEffect(() => {
    const scope = root.current;
    if (!scope || reduced || !pointer) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('split-type')])
      .then(([{ gsap }, { ScrollTrigger }, { default: SplitType }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const disconnect = connectScrollTracking(() => ScrollTrigger.update());
        const split = new SplitType(Array.from(scope.querySelectorAll<HTMLElement>('[data-split]')), { types: 'words' });
        const context = gsap.context(() => {
          for (const element of scope.querySelectorAll('[data-reveal]')) {
            const pieces = element.querySelectorAll('.word');
            gsap.from(pieces.length ? pieces : element, {
              y: 36, opacity: 0, duration: 0.62, stagger: 0.05,
              scrollTrigger: { trigger: element, start: 'top 89%', once: true },
            });
          }
          for (const element of scope.querySelectorAll('[data-parallax]')) {
            gsap.fromTo(element, { yPercent: -5 }, { yPercent: 5, ease: 'none',
              scrollTrigger: { trigger: element, scrub: true, start: 'top bottom', end: 'bottom top' } });
          }
          const lookbook = scope.querySelector<HTMLElement>('.lookbook');
          if (lookbook && matchMedia('(min-width: 960px) and (min-height: 740px)').matches) {
            ScrollTrigger.create({ trigger: lookbook, start: 'top top+=64', end: '+=200',
              pin: lookbook, pinSpacing: true });
          }
          const gallery = scope.querySelector<HTMLElement>('.gallery-track');
          if (gallery) {
            const cards = gallery.querySelectorAll('.gallery-card');
            gsap.from(cards, { x: 26, stagger: 0.08, duration: 0.6,
              scrollTrigger: { trigger: gallery, start: 'top 85%', once: true } });
          }
          const progress = scope.querySelector('[data-story-progress]');
          gsap.fromTo(progress, { scaleX: 0 }, { scaleX: 1, ease: 'none',
            scrollTrigger: { trigger: scope, start: 'top top', end: 'bottom bottom', scrub: true } });
        }, scope);
        cleanup = () => {
          context.revert();
          split.revert();
          disconnect();
        };
      }).catch(() => {});
    return () => { cancelled = true; cleanup?.(); };
  }, [root, reduced, pointer]);
}
