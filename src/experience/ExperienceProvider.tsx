import { useSmoothScroll } from './SmoothScroll';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AudioEngine, type Sound } from './audio';
import { ExperienceContext } from './context';
import { Cursor } from './Cursor';
import { Intro } from './Intro';
import { readPreference, savePreference, useMedia } from './settings';

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const pointer = useMedia('(hover: hover) and (pointer: fine)');
  const [effects, updateEffects] = useState(() => readPreference('legacy-effects') !== 'off');
  const [audio] = useState(() => new AudioEngine());
  const [sound, updateSound] = useState(false);
  const [volume, updateVolume] = useState(() => {
    const stored = readPreference('legacy-volume');
    return stored && Number.isFinite(Number(stored)) ? Math.min(1, Math.max(0, Number(stored))) : 0.45;
  });
  const [intro, setIntro] = useState(() => {
    try { return !sessionStorage.getItem('legacy-entered'); } catch { return true; }
  });

  useSmoothScroll(pointer && !reduced && effects && !intro);
  const play = useCallback((event: Sound) => audio.play(event), [audio]);
  const requestSound = useCallback(async () => {
    const enabled = await audio.enable();
    if (enabled) updateSound(true);
    return enabled;
  }, [audio]);
  const setSound = (value: boolean) => {
    savePreference('legacy-sound', value ? 'on' : 'off');
    if (value) {
      audio.setVolume(volume);
      void requestSound();
    } else {
      audio.mute();
      updateSound(false);
    }
  };
  const setVolume = (value: number) => {
    updateVolume(value);
    audio.setVolume(value);
    savePreference('legacy-volume', String(value));
  };
  const setEffects = (value: boolean) => {
    updateEffects(value);
    savePreference('legacy-effects', value ? 'on' : 'off');
  };
  useEffect(() => { audio.setVolume(volume); }, [audio, volume]);

  useEffect(() => {
    const visibility = () => { if (document.hidden) audio.suspend(); else void audio.resume(); };
    let previous: Element | null = null;
    const control = (target: EventTarget | null) => target instanceof Element
      ? target.closest('button:not(:disabled),a[href]') : null;
    const hover = (event: PointerEvent) => {
      const next = control(event.target);
      if (next && !next.closest('dialog') && next !== previous && event.pointerType === 'mouse') play('hover');
      previous = next;
    };
    const click = (event: MouseEvent) => {
      const target = control(event.target);
      if (target && !target.closest('dialog')) play('click');
    };
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('pointerover', hover);
    document.addEventListener('click', click, true);
    return () => {
      audio.suspend();
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('pointerover', hover);
      document.removeEventListener('click', click, true);
    };
  }, [audio, play]);

  const finishIntro = useCallback(() => {
    try { sessionStorage.setItem('legacy-entered', '1'); } catch { /* Storage can be disabled. */ }
    setIntro(false);
  }, []);

  return (
    <ExperienceContext.Provider value={{ reduced: reduced || !effects, pointer, sound, volume, effects, setEffects, setSound, setVolume, play, replay: () => setIntro(true) }}>
      <div data-effects={effects ? 'on' : 'off'}>{children}</div>
      {pointer && !reduced && effects && <Cursor />}
      {intro && <Intro reduced={reduced || !effects} audio={audio} sound={sound} setSound={setSound} requestSound={requestSound} volume={volume} setVolume={setVolume} finish={finishIntro} />}
    </ExperienceContext.Provider>
  );
}
