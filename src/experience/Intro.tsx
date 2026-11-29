import { useEffect, useRef } from 'react';
import type { AudioEngine } from './audio';
import { BrandMark } from './BrandMark';
import { openingCues } from './openingScore';
import { readPreference } from './settings';

interface IntroProps {
  reduced: boolean;
  audio: AudioEngine;
  sound: boolean;
  setSound: (enabled: boolean) => void;
  requestSound: () => Promise<boolean>;
  volume: number;
  setVolume: (volume: number) => void;
  finish: () => void;
}

export function Intro({ reduced, audio, sound, setSound, requestSound, volume, setVolume, finish }: IntroProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const playback = useRef<{ time: () => number; restart: () => void }>(null);
  const shader = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    const previousOverflow = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      modal.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (readPreference('legacy-sound') === 'on') void requestSound();
  }, [requestSound]);

  useEffect(() => {
    if (sound && playback.current) audio.startOpening(playback.current.time);
    if (!sound) audio.stopOpening();
  }, [audio, sound]);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    let cancelled = false;
    let context: gsap.Context | undefined;
    let light: ReturnType<typeof import('./openingLight')['createOpeningLight']>;
    let position = 0;
    let began: number | undefined;
    let disposeTicker: (() => void) | undefined;
    const time = () => Math.min(openingCues.end, position + (began === undefined ? 0 : (performance.now() - began) / 1000));
    const complete = () => {
      audio.stopOpening();
      modal.close();
      finish();
    };
    const phase = (name: string) => { modal.dataset.phase = name; };
    const visibility = () => {
      if (!playback.current) return;
      if (document.hidden) {
        position = time();
        began = undefined;
        audio.stopOpening();
      } else {
        began ??= performance.now();
        void audio.resume()?.then(() => {
          if (!cancelled && !document.hidden) audio.startOpening(time);
        });
      }
    };
    const fallback = window.setTimeout(complete, 7000);
    document.addEventListener('visibilitychange', visibility);
    void import('gsap').then(({ gsap }) => {
      if (cancelled) return;
      clearTimeout(fallback);
      context = gsap.context(() => {
        let lastShaderFrame = -1;
        const sequence = gsap.timeline({
          paused: true,
          onUpdate: () => {
            const elapsed = sequence.time();
            if (light && elapsed >= openingCues.streaks - 0.1 && elapsed <= openingCues.transition
              && elapsed - lastShaderFrame >= 1 / 16) {
              lastShaderFrame = elapsed;
              light.render(elapsed);
            }
          },
        });
        sequence
          .set('.intro-mark, .intro-title, .intro-streaks, .intro-shader', { opacity: 0 }, openingCues.darkness)
          .set('.intro-frame', { opacity: 1 }, openingCues.darkness)
          .call(phase, ['streaks'], openingCues.streaks)
          .call(phase, ['impact'], openingCues.impact)
          .call(phase, ['campaign'], openingCues.campaign)
          .call(phase, ['transition'], openingCues.transition);
        if (!reduced) {
          sequence
            .to('.intro-shader', { opacity: 1, duration: 0.2 }, openingCues.streaks)
            .to('.intro-shader', { opacity: 0, duration: 0.25 }, openingCues.transition)
            .fromTo('.intro-streaks', { xPercent: -30, opacity: 0 }, { immediateRender: false, xPercent: 24, opacity: 0.7, duration: 0.78, ease: 'power2.out' }, openingCues.streaks)
            .to('.intro-streaks', { opacity: 0.12, duration: 0.38 }, openingCues.impact)
            .fromTo('.intro-mark', { opacity: 1, clipPath: 'inset(52% 0 48% 0)' }, { immediateRender: false, opacity: 1, clipPath: 'inset(0% 0 0% 0)', duration: 0.48, ease: 'power4.out' }, openingCues.impact)
            .fromTo('.intro-title span', { yPercent: 105 }, { immediateRender: false, yPercent: 0, duration: 0.45, ease: 'power3.out' }, openingCues.campaign)
            .fromTo('.intro-frame', { clipPath: 'inset(0% 0% 0% 0%)' }, { immediateRender: false, clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power3.inOut' }, openingCues.transition);
        } else {
          sequence.to('.intro-mark', { opacity: 1, duration: 0.18 }, openingCues.impact)
            .to('.intro-frame', { opacity: 0, duration: 0.22 }, openingCues.end - 0.22);
        }
        sequence.set('.intro-title', { opacity: 1 }, openingCues.campaign)
          .to('.intro-actions', { opacity: 0, duration: 0.2 }, openingCues.end - 0.2);
        const update = () => {
          if (began === undefined || document.hidden) return;
          const elapsed = time();
          sequence.totalTime(elapsed, false);
          if (elapsed >= openingCues.end) {
            disposeTicker?.();
            complete();
          }
        };
        const restart = () => {
          lastShaderFrame = -1;
          sequence.totalTime(0, true);
          phase('darkness');
          position = 0;
          began = document.hidden ? undefined : performance.now();
          if (began !== undefined) audio.startOpening(time);
        };
        playback.current = { time, restart };
        gsap.ticker.add(update);
        disposeTicker = () => gsap.ticker.remove(update);
        restart();
      }, modal);
      if (!reduced && shader.current && ('ResizeObserver' in window)) {
        void import('./openingLight').then(({ createOpeningLight }) => {
          if (!cancelled && shader.current) light = createOpeningLight(shader.current);
        }).catch(() => {});
      }
    }).catch(() => {});
    return () => {
      cancelled = true;
      clearTimeout(fallback);
      document.removeEventListener('visibilitychange', visibility);
      context?.revert();
      disposeTicker?.();
      playback.current = null;
      light?.dispose();
      audio.stopOpening();
    };
  }, [audio, reduced, finish]);

  const skip = () => {
    audio.stopOpening();
    finish();
  };
  const replay = () => {
    if (!playback.current) return;
    playback.current.restart();
    if (!sound && readPreference('legacy-sound') === 'on') void requestSound();
  };

  return (
    <dialog ref={dialog} className="legacy-intro" data-reduced={reduced} aria-label="LEGACY opening"
      onCancel={(event) => { event.preventDefault(); skip(); }}>
      <div className="intro-frame">
        <div className="intro-streaks" aria-hidden="true" />
        <div className="intro-shader" aria-hidden="true" ref={shader} />
        <div className="intro-grain" aria-hidden="true" />
        <div className="intro-lockup">
          <div className="intro-mark"><BrandMark /></div>
          <h2 className="intro-title"><span>Leave a legacy.</span></h2>
        </div>
      </div>
      <div className="intro-actions">
        <button className="intro-sound" type="button" onClick={() => setSound(!sound)}>{sound ? 'Mute' : 'Enable sound'}</button>
        <label className="intro-volume">Volume <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></label>
        <button type="button" onClick={replay}>Replay intro</button>
        <button type="button" className="intro-skip" autoFocus onClick={skip}>Skip intro</button>
      </div>
    </dialog>
  );
}
