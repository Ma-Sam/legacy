import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useExperience } from './context';
import { ErrorBoundary } from '../components/ErrorBoundary';

export interface Rack {
  selected: number;
  models: (string | undefined)[];
  onSelect: (index: number) => void;
}

const Scene = lazy(() => import('../components/three/ClothingScene'));
let supported: boolean | undefined;

function canUseWebGL() {
  if (supported !== undefined) return supported;
  try {
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    if (memory && memory < 4) return supported = false;
    const gl = document.createElement('canvas').getContext('webgl2');
    supported = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { supported = false; }
  return supported;
}

export function ProductViewer({ model, fallback, ambient = false, compact = false, auto = false, rack }: {
  model?: string; fallback: ReactNode; ambient?: boolean; compact?: boolean; auto?: boolean; rack?: Rack;
}) {
  const { reduced } = useExperience();
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    if (!('IntersectionObserver' in window)) {
      return () => document.removeEventListener('visibilitychange', update);
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && auto && !reduced && !document.hidden) setActive(canUseWebGL());
    });
    if (host.current) observer.observe(host.current);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, [auto, reduced]);
  return <div className={compact ? "viewer viewer-compact" : "viewer"} ref={host}>
    <div className="viewer-stage" data-cursor={active ? rack ? 'ROTATE' : 'DRAG' : 'PLAY'} hidden={compact && !active}>
      {fallback}
      {active && !reduced && <div className="viewer-canvas">
        <ErrorBoundary fallback={<p className="viewer-error" role="status">3D is unavailable. The image preview is still available.</p>}>
          <Suspense fallback={<p className="viewer-error" role="status">Loading 3D preview…</p>}>
            <Scene model={model} ambient={ambient} rack={rack} paused={(!visible && 'IntersectionObserver' in window) || hidden} />
          </Suspense>
        </ErrorBoundary>
      </div>}
    </div>
    {!auto && !reduced && <button type="button" className="legacy-cta" aria-pressed={active} data-cursor="PLAY" onClick={() => {
      if (active) setActive(false);
      else if (canUseWebGL()) setActive(true);
      else setUnavailable(true);
    }}>{active ? 'Close 3D preview' : 'Open 3D preview'}</button>}
    {unavailable && <p role="status">3D is unavailable on this device.</p>}
    {!model && (!rack || rack.models.some((url) => !url)) && (!compact || active) && <p className="viewer-caption">3D study · sample geometry</p>}
  </div>;
}
