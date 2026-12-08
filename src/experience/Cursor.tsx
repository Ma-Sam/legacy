import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motionTokens } from './motionTokens';
import { interaction } from './interaction';

export type CursorState = 'DEFAULT' | 'VIEW' | 'SHOP' | 'EXPLORE' | 'DRAG' | 'PLAY' | 'ADD' | 'ADD TO BAG' | 'CLOSE' | 'NEXT' | 'PREVIOUS' | 'REVEAL' | 'ROTATE' | 'ZOOM' | 'DISCOVER';

export function Cursor() {
  const [surface, setSurface] = useState<HTMLElement>(() => document.body);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => setSurface(document.querySelector<HTMLElement>('dialog[open][data-cursor-surface]') ?? document.body);
    const observer = new MutationObserver(update);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const label = root.querySelector<HTMLElement>('.cursor-label')!;
    const tail = root.querySelector<HTMLElement>('.cursor-tail')!;
    const lens = root.querySelector<HTMLImageElement>('.cursor-preview')!;
    const ripple = root.querySelector<HTMLElement>('.cursor-ripple')!;
    let visible = false;
    let x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, trailX = 0, trailY = 0;
    let unsubscribe: (() => void) | undefined;
    let preview = '';
    let click: Animation | undefined;
    const halt = () => {
      visible = false;
      unsubscribe?.(); unsubscribe = undefined;
      document.documentElement.classList.remove('cursor-active');
    };
    const step = (frame: typeof interaction.frame) => {
      const held = frame.pressed;
      root.toggleAttribute('data-pressed', held);
      vx = (vx + (tx - x) * motionTokens.cursorEase) * .62;
      vy = (vy + (ty - y) * motionTokens.cursorEase) * .62;
      x += vx; y += vy;
      trailX += (x - trailX) * .19;
      trailY += (y - trailY) * .19;
      root.style.transform = `translate3d(${x}px,${y}px,0)`;
      tail.style.transform = `translate3d(${trailX - x}px,${trailY - y}px,0) translate(-50%,-50%)`;
      root.style.setProperty('--cursor-stretch', String(1 + Math.min(.24, frame.speed * .10)));
      root.style.setProperty('--cursor-squash', String(1 - Math.min(.15, frame.speed * .06)));
      root.style.setProperty('--cursor-angle', `${frame.direction}rad`);
    };
    const move = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || event.pointerType === 'touch' || document.hidden
        || target.closest('dialog:not([data-cursor-surface]),input,select,textarea,[contenteditable],[data-native-cursor]')
        || window.getSelection()?.type === 'Range') { halt(); return; }
      const control = target.closest('[data-cursor],a,button');
      if (!control && target.closest('p,h1,h2,h3,h4,label,figcaption,pre')) { halt(); return; }
      const bounds = target.closest('.magnetic')?.getBoundingClientRect();
      tx = event.clientX + (bounds ? (bounds.left + bounds.width / 2 - event.clientX) * .14 : 0);
      ty = event.clientY + (bounds ? (bounds.top + bounds.height / 2 - event.clientY) * .14 : 0);
      if (!visible) { x = trailX = tx; y = trailY = ty; vx = vy = 0; }
      const state = control?.getAttribute('data-cursor') ?? (control ? 'VIEW' : 'DEFAULT');
      if (root.dataset.state !== state) {
        root.dataset.state = state;
        label.textContent = state === 'DEFAULT' ? '' : state === 'ADD' ? 'ADD TO BAG' : state;
      }
      const next = target.closest('[data-cursor-preview]')?.getAttribute('data-cursor-preview') ?? '';
      if (next !== preview) {
        preview = next;
        if (next) lens.src = next;
        root.toggleAttribute('data-preview', Boolean(next));
      }
      visible = true;
      document.documentElement.classList.add('cursor-active');
      unsubscribe ??= interaction.subscribe(step);
    };
    const down = () => {
      if (!visible || !ripple.animate) return;
      click?.cancel();
      click = ripple.animate([{ opacity: .7, scale: .45 }, { opacity: 0, scale: 1.45 }], { duration: 360 });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    window.addEventListener('blur', halt);
    window.addEventListener('keydown', halt);
    document.addEventListener('selectionchange', halt);
    document.addEventListener('visibilitychange', halt);
    document.documentElement.addEventListener('pointerleave', halt);
    return () => {
      halt(); click?.cancel();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('blur', halt);
      window.removeEventListener('keydown', halt);
      document.removeEventListener('selectionchange', halt);
      document.removeEventListener('visibilitychange', halt);
      document.documentElement.removeEventListener('pointerleave', halt);
    };
  }, [surface]);
  return createPortal(<div aria-hidden="true" className="experience-cursor creative-cursor" ref={ref}>
    <span className="cursor-label" /><i className="cursor-tail" /><i className="cursor-ripple" /><img className="cursor-preview" alt="" />
  </div>, surface);
}
