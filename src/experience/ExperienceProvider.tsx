import { interaction } from './interaction';
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AudioEngine, type Sound } from './audio';
import { ExperienceContext } from './context';
import { Intro } from './Intro';
import { readPreference, savePreference, useMedia } from './settings';
import { useSmoothScroll } from './SmoothScroll';

const muteKey = 'legacy-mute';
const Cursor = lazy(() => import('./Cursor').then((module) => ({ default: module.Cursor })));

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const pointer = useMedia('(hover: hover) and (pointer: fine)');
  const [audio] = useState(() => new AudioEngine());
  const [muted, updateMuted] = useState(() => readPreference(muteKey) === 'on');
  const [intro, setIntro] = useState(true);
  const mutePreference = useRef(muted);

  useSmoothScroll(pointer && !reduced && !intro);
  const play = useCallback((event: Sound) => audio.play(event), [audio]);
  const setMuted = (value: boolean) => {
    mutePreference.current = value;
    savePreference(muteKey, value ? 'on' : 'off');
    audio.setMuted(value);
    updateMuted(value);
  };

  useEffect(() => {
    const release = audio.attach(mutePreference.current);
    const detachInteraction = interaction.attach((frame) => audio.readBands(frame));
    const attempt = window.setTimeout(() => audio.activate(), 0);
    const onPointer = (event: PointerEvent) => {
      if (event.isTrusted && event.isPrimary
        && (event.type === 'pointerdown' ? event.pointerType === 'mouse' && event.button === 0 : event.pointerType !== 'mouse')) {
        audio.activate();
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.isTrusted && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) audio.activate();
    };
    const onTouch = (event: TouchEvent) => { if (event.isTrusted) audio.activate(); };
    const onVisibility = () => audio.setHidden(document.hidden);
    const onPageHide = () => audio.setHidden(true);
    const onPageShow = () => audio.setHidden(document.hidden);
    let previous: Element | null = null;
    const control = (target: EventTarget | null) => target instanceof Element
      ? target.closest('button:not(:disabled),a[href]') : null;
    const hover = (event: PointerEvent) => {
      const next = control(event.target);
      if (next && !next.closest('[data-quiet]') && next !== previous && event.pointerType === 'mouse') play('hover');
      previous = next;
    };
    const click = (event: MouseEvent) => {
      const target = control(event.target);
      if (target?.closest('[data-quiet]')) return;
      if (event.isTrusted) audio.activate();
      if (target) play('click');
    };
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('pointerup', onPointer, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('touchend', onTouch, { capture: true, passive: true });
    window.addEventListener('click', click, true);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('pointerover', hover);
    return () => {
      clearTimeout(attempt);
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('pointerup', onPointer, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('touchend', onTouch, true);
      window.removeEventListener('click', click, true);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('pointerover', hover);
      detachInteraction();
      release();
    };
  }, [audio, play]);

  const finish = useCallback(() => setIntro(false), []);
  return <ExperienceContext.Provider value={{ reduced, pointer, muted, setMuted, play }}>
    {children}
    {pointer && !reduced && !intro && <Suspense fallback={null}><Cursor /></Suspense>}
    {intro && <Intro reduced={reduced} audio={audio} finish={finish} />}
  </ExperienceContext.Provider>;
}
