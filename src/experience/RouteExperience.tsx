import { Suspense, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { motion } from 'framer-motion';
import { motionTokens } from './motionTokens';
import { BrandMark } from './BrandMark';
import { useExperience } from './context';

export function RouteExperience({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigation = useNavigationType();
  const { reduced, play } = useExperience();
  const positions = useRef(new Map<string, number>());
  const previous = useRef<{ key: string; pathname: string } | null>(null);
  const main = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const original = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = original; };
  }, []);

  return (
    <main id="main-content" className="flex-1 pt-16" tabIndex={-1} ref={main}>
      <Suspense fallback={<p role="status" className="route-loading"><BrandMark /><span>Loading the storefront...</span></p>}>
        <RoutePosition locationKey={location.key} sync={() => {
          const last = previous.current;
          if (last?.key === location.key) return;
          const y = navigation === 'POP' ? positions.current.get(location.key) ?? 0 : 0;
          previous.current = { key: location.key, pathname: location.pathname };
          const anchor = location.hash && document.getElementById(location.hash.slice(1));
          if (anchor) { anchor.scrollIntoView(); return; }
          if (!last || (last.pathname === location.pathname && navigation !== 'POP')) return;
          window.scrollTo({ top: y, behavior: 'instant' });
          main.current?.focus({ preventScroll: true });
          play(location.pathname === '/shop' ? 'collection' : location.pathname.startsWith('/product/') ? 'product' : 'route');
        }} save={(y) => {
          positions.current.set(location.key, y);
          if (positions.current.size > 100) {
            const oldest = positions.current.keys().next().value;
            if (oldest !== undefined) positions.current.delete(oldest);
          }
        }}>
          {children}
          {!reduced && location.key !== 'default' && !location.hash && (
            <CinematicMask key={location.pathname} label={location.pathname.startsWith('/product/')
              ? 'Product study' : location.pathname.split('/').filter(Boolean)[0] ?? 'Home'} />
          )}
        </RoutePosition>
      </Suspense>
    </main>
  );
}

export function CinematicMask({ label }: { label: string }) {
  return <motion.div className="route-mask spatial-mask" aria-hidden="true"
    initial={{ clipPath: 'polygon(0 0,100% 0,100% 100%,72% 100%,46% 100%,23% 100%,0 100%)' }}
    animate={{ clipPath: [
      'polygon(0 0,100% 0,100% 100%,72% 100%,46% 100%,23% 100%,0 100%)',
      'polygon(0 0,100% 0,100% 55%,72% 66%,46% 60%,23% 45%,0 48%)',
      'polygon(0 0,100% 0,100% 0,72% 0,46% 0,23% 0,0 0)',
    ] }}
    transition={{ duration: motionTokens.mask, times: [0, 0.23, 1], ease: [...motionTokens.easing] }}>
    <motion.div className="route-mask-brand" initial={{ y: 44, rotateX: -24, scale: 0.91, opacity: 0.45 }} animate={{ y: 0, rotateX: 0, scale: 1, opacity: 1 }}
      transition={{ duration: motionTokens.quick }}><BrandMark /><span>{label}</span></motion.div>
  </motion.div>;
}

function RoutePosition({ locationKey, sync, save, children }: {
  locationKey: string; sync: () => void; save: (y: number) => void; children: ReactNode;
}) {
  const handlers = useRef({ sync, save });
  useLayoutEffect(() => { handlers.current = { sync, save }; });
  useLayoutEffect(() => {
    handlers.current.sync();
    const current = handlers.current.save;
    const record = () => current(window.scrollY);
    window.addEventListener('scroll', record, { passive: true });
    return () => window.removeEventListener('scroll', record);
  }, [locationKey]);
  return children;
}
