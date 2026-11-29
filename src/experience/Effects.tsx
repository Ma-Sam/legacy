import { useEffect, useRef, type ReactNode, type ImgHTMLAttributes } from 'react';
import { useExperience } from './context';

export function MaskedText({ children }: { children: ReactNode }) {
  return <span className="masked-text"><span>{children}</span></span>;
}
export function TextReveal({ children }: { children: ReactNode }) {
  return <span data-reveal className="text-reveal">{children}</span>;
}
export function SplitTextAnimation({ text }: { text: string }) {
  return <span className="text-reveal" aria-label={text}><span aria-hidden="true" data-split data-reveal>{text}</span></span>;
}
export function ScrambleText({ text }: { text: string }) {
  const { reduced } = useExperience();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || reduced || !('IntersectionObserver' in window)) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const count = Math.floor((now - start) / 32);
        node.textContent = text.split('').map((letter, i) =>
          i < count || letter === ' ' ? letter : '░▒▓/·'[Math.floor(Math.random() * 5)]
        ).join('');
        if (count < text.length) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); node.textContent = text; };
  }, [text, reduced]);
  return <span aria-label={text}><span ref={ref} aria-hidden="true">{text}</span></span>;
}
export function Marquee({ text }: { text: string }) {
  return <div className="story-marquee"><span className="sr-only">{text}</span><div aria-hidden="true">
    {Array.from({ length: 4 }, (_, index) => <span key={index}>{text} <i>✳</i></span>)}
  </div></div>;
}
export function ImageReveal({ children }: { children: ReactNode }) {
  return <div className="image-reveal"><div data-reveal>{children}</div></div>;
}
export function ParallaxImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  return <div className="parallax-image"><img {...props} data-parallax /></div>;
}
function useDisplacement(rgb: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const { reduced, pointer } = useExperience();
  useEffect(() => {
    const host = ref.current;
    if (!host || reduced || !pointer) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const initialize = () => {
      const image = host.querySelector('img');
      if (!image?.complete || !image.naturalWidth) return;
      host.removeEventListener('pointerenter', initialize);
      void import('./displacement').then(({ createDisplacement }) => {
        if (!cancelled) cleanup = createDisplacement(host, image, rgb);
      }).catch(() => {});
    };
    host.addEventListener('pointerenter', initialize);
    return () => {
      cancelled = true;
      cleanup?.();
      host.removeEventListener('pointerenter', initialize);
    };
  }, [rgb, pointer, reduced]);
  return ref;
}

export function ImageDistortion({ effect, ...props }: ImgHTMLAttributes<HTMLImageElement> & {
  effect: 'rgb' | 'hover' | 'liquid';
}) {
  const distortion = useDisplacement(effect === 'rgb');
  return <div className={`image-distortion effect-${effect}`} ref={distortion}><img {...props} />
    {effect === 'rgb' && <img src={props.src} alt="" aria-hidden="true" loading="lazy" />}
  </div>;
}
export function RGBShift(props: ImgHTMLAttributes<HTMLImageElement>) {
  return <ImageDistortion {...props} effect="rgb" />;
}
export function HoverDisplacement(props: ImgHTMLAttributes<HTMLImageElement>) {
  return <ImageDistortion {...props} effect="hover" />;
}
export function LiquidDistortion({ children }: { children: ReactNode }) {
  const distortion = useDisplacement(false);
  return <div className="image-distortion effect-liquid" ref={distortion}>{children}</div>;
}
export function NoiseOverlay() {
  return <span className="noise-overlay" aria-hidden="true" />;
}
