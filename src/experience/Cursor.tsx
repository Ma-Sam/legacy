import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motionTokens } from './motionTokens';

export type CursorState = 'DEFAULT' | 'VIEW' | 'SHOP' | 'EXPLORE' | 'DRAG' | 'PLAY' | 'ADD TO BAG' | 'CLOSE' | 'NEXT' | 'PREVIOUS';

export function Cursor() {
  const [surface, setSurface] = useState<HTMLElement>(() => document.body);
  useEffect(() => {
    const update = () => setSurface(document.querySelector<HTMLElement>('dialog[open][data-cursor-surface]') ?? document.body);
    const observer = new MutationObserver(update);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    return () => observer.disconnect();
  }, []);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cursor = ref.current;
    if (!cursor) return;
    let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0;
    let visible = false;
    const tick = () => {
      x += (targetX - x) * motionTokens.cursorEase;
      y += (targetY - y) * motionTokens.cursorEase;
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
      frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.15
        ? requestAnimationFrame(tick) : 0;
    };
    const hide = () => {
      visible = false;
      document.documentElement.classList.remove('cursor-active');
    };
    const move = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || event.pointerType === 'touch'
        || target.closest('dialog:not([data-cursor-surface]),input,select,textarea,[contenteditable],[data-native-cursor]')
        || window.getSelection()?.type === 'Range') {
        hide();
        return;
      }
      if (document.hidden) { hide(); return; }
      const control = target.closest('[data-cursor],a,button');
      if (!control && target.closest('p,h1,h2,h3,h4,label,figcaption,pre')) { hide(); return; }
      const magnetic = target.closest('.magnetic');
      const bounds = magnetic?.getBoundingClientRect();
      targetX = event.clientX + (bounds ? (bounds.left + bounds.width / 2 - event.clientX) * 0.085 : 0);
      targetY = event.clientY + (bounds ? (bounds.top + bounds.height / 2 - event.clientY) * 0.085 : 0);
      if (!visible) { x = targetX; y = targetY; }
      const state = control?.getAttribute('data-cursor') || (control ? 'VIEW' : 'DEFAULT');
      cursor.dataset.state = state;
      cursor.firstElementChild!.textContent = control?.getAttribute('data-cursor-label') ?? (state === 'DEFAULT' ? '' : state);
      if (!frame) tick();
      visible = true;
      document.documentElement.classList.add('cursor-active');
    };
    const down = () => { cursor.dataset.pressed = 'true'; };
    const up = () => { delete cursor.dataset.pressed; };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    document.addEventListener('selectionchange', hide);
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('keydown', hide);
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      cancelAnimationFrame(frame);
      hide();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      document.removeEventListener('selectionchange', hide);
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('keydown', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, [surface]);
  return createPortal(<div aria-hidden="true" className="experience-cursor" ref={ref}><span /></div>, surface);
}
