import { interaction } from './interaction';
import { useGalleryDrag } from './creative/useGalleryDrag';
import { useEffect, useRef, type ReactNode } from 'react';
import { MagneticButton } from './Magnetic';
import { useExperience } from './context';

export function LineReveal({ children }: { children: ReactNode }) {
  return <span className="kinetic-line" data-kinetic aria-hidden="true">{children}</span>;
}

export function CharacterStagger({ text }: { text: string }) {
  return <span data-split lang={/\p{Script=Arabic}/u.test(text) ? 'ar' : undefined} dir="auto">{text}</span>;
}

export function MotionBlur({ children }: { children: ReactNode }) {
  return <div className="motion-blur" data-motion-blur>{children}</div>;
}

export function KineticTypography({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { reduced, pointer } = useExperience();
  useEffect(() => {
    const node = ref.current;
    if (!node || reduced || !pointer || !('IntersectionObserver' in window)) return;
    let stop: (() => void) | undefined;
    const observe = new IntersectionObserver(([entry]) => {
      stop?.();
      if (!entry.isIntersecting) return;
      stop = interaction.subscribe((frame) => {
        const bounds = node.getBoundingClientRect();
        const inside = frame.x > bounds.left && frame.x < bounds.right && frame.y > bounds.top && frame.y < bounds.bottom;
        node.style.setProperty('--kinetic-skew', Math.max(-5, Math.min(5, frame.scrollVelocity * 2.1)).toFixed(2) + 'deg');
        node.style.setProperty('--kinetic-stretch', (1 + (inside ? frame.intensity * .055 : 0)).toFixed(3));
        node.style.setProperty('--kinetic-weight', String(830 + (inside ? Math.min(70, frame.speed * 18) : 0)));
        node.style.setProperty('--kinetic-space', (inside ? frame.speed * .033 : 0).toFixed(3) + 'em');
      });
    });
    observe.observe(node);
    return () => { observe.disconnect(); stop?.(); };
  }, [reduced, pointer]);
  return <span ref={ref} className="kinetic-text" dir="auto">
    <span className="sr-only">{lines.join(' ')}</span>
    {lines.map((line) => <LineReveal key={line}><CharacterStagger text={line} /></LineReveal>)}
  </span>;
}

export function ScrollProgress() {
  return <div className="story-progress" data-story-progress aria-hidden="true" />;
}

export function HorizontalGallery({ children, axis = 'x' }: { children: ReactNode; axis?: 'x' | 'y' }) {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const { reduced } = useExperience();
  useGalleryDrag(track, axis, reduced);
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const update = () => {
      const max = axis === 'x' ? node.scrollWidth - node.clientWidth : node.scrollHeight - node.clientHeight;
      progress.current?.style.setProperty('--gallery-progress', String(max > 0 ? (axis === 'x' ? node.scrollLeft : node.scrollTop) / max : 1));
    };
    node.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => { node.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [axis]);
  const shift = (direction: number) => {
    const node = track.current;
    if (!node) return;
    const horizontal = axis === 'x';
    const position = horizontal ? node.scrollLeft : node.scrollTop;
    const size = horizontal ? node.clientWidth : node.clientHeight;
    const max = (horizontal ? node.scrollWidth : node.scrollHeight) - size;
    const destination = direction > 0 && position >= max - 2 ? 0 : direction < 0 && position <= 2
      ? max : position + direction * size * .72;
    node.scrollTo({ [horizontal ? 'left' : 'top']: destination, behavior: reduced ? 'instant' : 'smooth' });
  };
  return <>
    <div className="gallery-controls">
      <MagneticButton aria-label="Previous categories" cursor="PREVIOUS" onClick={() => shift(-1)}>←</MagneticButton>
      <MagneticButton aria-label="Next categories" cursor="NEXT" onClick={() => shift(1)}>→</MagneticButton>
    </div>
    <div className="gallery-track phase-gallery-track" ref={track} tabIndex={0} data-axis={axis} data-cursor="DRAG" data-gallery-track data-lenis-prevent aria-label="Collection categories">{children}</div>
    <div className="gallery-progress" ref={progress} aria-hidden="true"><span /></div>
  </>;
}

export function ImageSequence({ images, current, className = '' }: {
  images: { src: string; alt: string; focus: string }[]; current: number; className?: string;
}) {
  return <div className={`image-sequence ${className}`}>
    {images.map((image, index) => <img key={image.focus} loading="lazy" src={image.src}
      alt={index === current ? image.alt : ''} aria-hidden={index !== current}
      className={`sequence-image ${index === current ? 'is-current' : ''}`} style={{ objectPosition: image.focus }} />)}
  </div>;
}

export function PinnedSection({ id, children }: { id: string; children: ReactNode }) {
  return <section className="story-section phase-collection" id={id} data-pin-gallery>{children}</section>;
}
