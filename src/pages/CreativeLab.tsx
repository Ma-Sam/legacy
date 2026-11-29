import { useExperience } from '../experience/context';
import { MagneticButton } from '../experience/Magnetic';
import { HorizontalGallery, KineticTypography } from '../experience/StoryPrimitives';
import { Surface, type Study } from '../experience/creative/Surface';
import { Spotlight } from '../experience/creative/Spotlight';
import { useRef, useState } from 'react';
import { useStoryMotion } from '../experience/MotionEngine';

const campaign = import.meta.env.BASE_URL + 'campaign.webp';
const modes: Study[] = ['fluid', 'mark', 'image', 'cloth'];

export default function CreativeLab() {
  const { play } = useExperience();
  const story = useRef<HTMLElement>(null);
  useStoryMotion(story);
  const [mode, setMode] = useState<Study>('fluid');
  const [grid, setGrid] = useState(true);
  const [vertical, setVertical] = useState(false);
  return <article ref={story} className="story-section creative-lab">
    <h1>Interaction lab</h1>
    <KineticTypography lines={['Motion as material.']} />
    <KineticTypography lines={['اترك إرثًا.']} />
    <div className="wardrobe-tabs">
      <MagneticButton onClick={() => play('collection')}>Test audio reactivity</MagneticButton>
      {modes.map((item) => <MagneticButton key={item} aria-pressed={mode === item} onClick={() => setMode(item)}>{item}</MagneticButton>)}
      <MagneticButton aria-pressed={grid} onClick={() => setGrid(!grid)}>Warp grid</MagneticButton>
      <MagneticButton aria-pressed={vertical} onClick={() => setVertical(!vertical)}>Vertical gallery</MagneticButton>
    </div>
    <div className="creative-experiment"><Surface study={mode} source={mode === 'image' ? campaign : undefined} /></div>
    <Spotlight image={campaign} alt="Editorial campaign preview" grid={grid} />
    <HorizontalGallery axis={vertical ? 'y' : 'x'}>
      {Array.from({ length: 5 }, (_, i) => <div className="phase-gallery-card" key={i}>Gallery sample {i + 1}</div>)}
    </HorizontalGallery>
  </article>;
}
