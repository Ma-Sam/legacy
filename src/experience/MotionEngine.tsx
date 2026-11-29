import { connectScrollTracking } from './SmoothScroll';
import { useEffect, type RefObject } from 'react';
import { useExperience } from './context';
import { motionTokens as motion } from './motionTokens';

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
        const safeSplit = Array.from(scope.querySelectorAll<HTMLElement>('[data-split]'))
          .filter((node) => !/\p{Script=Arabic}/u.test(node.textContent ?? ''));
        const split = new SplitType(safeSplit, { types: 'words,chars' });
        const media = gsap.matchMedia();
        const context = gsap.context(() => {
          for (const element of scope.querySelectorAll('[data-reveal]')) {
            const pieces = element.querySelectorAll('.word');
            gsap.from(pieces.length ? pieces : element, {
              y: 30, opacity: 0.25, duration: motion.reveal, ease: motion.easeName, stagger: motion.stagger,
              scrollTrigger: { trigger: element, start: 'top 89%', once: true },
            });
          }
          for (const line of scope.querySelectorAll('[data-kinetic]')) {
            const chars = line.querySelectorAll('.char');
            if (!chars.length) continue;
            gsap.from(chars, {
              yPercent: 110, opacity: 0.4, scale: 0.9, stagger: motion.stagger,
              scrollTrigger: { trigger: line, scrub: motion.scrub, start: 'top 94%', end: 'top 56%' },
            });
          }
          for (const element of scope.querySelectorAll('[data-parallax],[data-zoom]')) {
            const zoom = element.hasAttribute('data-zoom');
            gsap.fromTo(element, zoom ? { scale: 1.18 } : { yPercent: -motion.parallax },
              { ...(zoom ? { scale: 1.02 } : { yPercent: motion.parallax }), ease: 'none',
                scrollTrigger: { trigger: element, scrub: motion.scrub, start: 'top bottom', end: 'bottom top' } });
          }
          const blur = scope.querySelector('[data-motion-blur]');
          if (blur) gsap.fromTo(blur, { filter: 'blur(1.4px)' }, { filter: 'blur(0px)', ease: 'none',
            scrollTrigger: { trigger: blur, scrub: motion.scrub, start: 'top 100%', end: 'top 67%' } });
          const bar = scope.querySelector('[data-story-progress]');
          if (bar) gsap.to(bar, { scaleX: 1, ease: 'none',
            scrollTrigger: { trigger: scope, start: 'top top', end: 'bottom bottom', scrub: true } });
          const chapter = scope.querySelector<HTMLElement>('[data-pin-gallery]');
          const gallery = chapter?.querySelector<HTMLElement>('[data-gallery-track]');
          if (!chapter || !gallery) return;
          media.add('(min-width: 1000px) and (min-height: 730px)', () => {
            const overflow = () => gallery.scrollWidth - gallery.clientWidth;
            if (overflow() < 24) return;
            chapter.dataset.scrollLinked = 'true';
            ScrollTrigger.create({
              trigger: chapter, start: 'top top+=64',
              end: () => `+=${Math.max(480, overflow())}`, pin: true, invalidateOnRefresh: true,
              onUpdate: ({ progress }) => { if (!gallery.hasAttribute('data-dragging')) gallery.scrollLeft = progress * overflow(); },
            });
            return () => { delete chapter.dataset.scrollLinked; };
          });
        }, scope);
        cleanup = () => {
          media.revert();
          context.revert();
          split.revert();
          disconnect();
        };
      }).catch(() => {});
    return () => { cancelled = true; cleanup?.(); };
  }, [root, reduced, pointer]);
}
