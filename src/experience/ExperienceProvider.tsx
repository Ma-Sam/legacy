import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AudioEngine, type Sound } from './audio';
import { ExperienceContext } from './context';
import { Cursor } from './Cursor';
import { Intro } from './Intro';
import { readPreference, savePreference, useMedia } from './settings';
import { useSmoothScroll } from './SmoothScroll';

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const pointer = useMedia('(hover: hover) and (pointer: fine)');
  const [audio] = useState(() => new AudioEngine());
  const [muted, updateMuted] = useState(() => readPreference('legacy-mute') === 'on');
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(true);
  const consent = useRef(muted);
  const unlocked = useRef(false);

  useSmoothScroll(pointer && !reduced && !intro);
  const play = useCallback((event: Sound) => audio.play(event), [audio]);
  const requestSound = useCallback(async () => {
    if (consent.current || unlocked.current || document.hidden) return;
    if (await audio.enable() && !consent.current) {
      unlocked.current = true;
      setReady(true);
    }
  }, [audio]);
  const setMuted = (value: boolean) => {
    consent.current = value;
    savePreference('legacy-mute', value ? 'on' : 'off');
    updateMuted(value);
    if (value) {
      unlocked.current = false;
      audio.mute();
      setReady(false);
    } else {
      void requestSound();
    }
  };

  useEffect(() => {
    const attempt = window.setTimeout(() => void requestSound(), 0);
    const unlock = (event: Event) => { if (event.isTrusted) void requestSound(); };
    const visibility = () => {
      if (document.hidden) audio.suspend();
      else if (unlocked.current) void audio.resume();
      else void requestSound();
    };
    let previous: Element | null = null;
    const control = (target: EventTarget | null) => target instanceof Element
      ? target.closest('button:not(:disabled),a[href]') : null;
    const hover = (event: PointerEvent) => {
      const next = control(event.target);
      if (next && next !== previous && event.pointerType === 'mouse') play('hover');
      previous = next;
    };
    const click = (event: MouseEvent) => {
      if (control(event.target)?.closest('[data-quiet]') === null) play('click');
    };
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('pointerup', unlock, true);
    document.addEventListener('keydown', unlock, true);
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('pointerover', hover);
    document.addEventListener('click', click, true);
    return () => {
      clearTimeout(attempt);
      audio.suspend();
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('pointerup', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('pointerover', hover);
      document.removeEventListener('click', click, true);
    };
  }, [audio, play, requestSound]);

  const finish = useCallback(() => setIntro(false), []);
  return <ExperienceContext.Provider value={{ reduced, pointer, muted, setMuted, play }}>
    {children}
    {pointer && !reduced && !intro && <Cursor />}
    {intro && <Intro reduced={reduced} audio={audio} sound={ready} finish={finish} />}
  </ExperienceContext.Provider>;
}
