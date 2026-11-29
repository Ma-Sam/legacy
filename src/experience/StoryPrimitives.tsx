import { useEffect, useRef, type ReactNode } from 'react';
import { MagneticButton } from './Magnetic';
import { useExperience } from './context';

export function LineReveal({ children }: { children: ReactNode }) {
  return <span className="kinetic-line" data-kinetic aria-hidden="true">{children}</span>;
}

export function CharacterStagger({ text }: { text: string }) {
  return <span data-split>{text}</span>;
}

export function MotionBlur({ children }: { children: ReactNode }) {
  return <div className="motion-blur" data-motion-blur>{children}</div>;
}

export function KineticTypography({ lines }: { lines: string[] }) {
  return <span className="kinetic-text">
    <span className="sr-only">{lines.join(' ')}</span>
    {lines.map((line) => <LineReveal key={line}><CharacterStagger text={line} /></LineReveal>)}
  </span>;
}

export function ScrollProgress() {
  return <div className="story-progress" data-story-progress aria-hidden="true" />;
}

export function HorizontalGallery({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const { reduced } = useExperience();
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const update = () => {
      const max = node.scrollWidth - node.clientWidth;
      progress.current?.style.setProperty('--gallery-progress', String(max > 0 ? node.scrollLeft / max : 1));
    };
    node.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => { node.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);
  const shift = (direction: number) => {
    const node = track.current;
    if (node) node.scrollBy({ left: direction * node.clientWidth * 0.72, behavior: reduced ? 'instant' : 'smooth' });
  };
  return <>
    <div className="gallery-controls">
      <MagneticButton aria-label="Previous categories" cursor="PREVIOUS" onClick={() => shift(-1)}>←</MagneticButton>
      <MagneticButton aria-label="Next categories" cursor="NEXT" onClick={() => shift(1)}>→</MagneticButton>
    </div>
    <div className="gallery-track phase-gallery-track" ref={track} data-gallery-track data-lenis-prevent aria-label="Collection categories">{children}</div>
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
