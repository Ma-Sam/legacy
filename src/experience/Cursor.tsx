import { useEffect, useRef } from 'react';

export type CursorState = 'DEFAULT' | 'VIEW' | 'SHOP' | 'EXPLORE' | 'DRAG' | 'PLAY' | 'ADD' | 'BACK';

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cursor = ref.current;
    if (!cursor) return;
    let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0;
    let visible = false;
    const tick = () => {
      x += (targetX - x) * 0.23;
      y += (targetY - y) * 0.23;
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
        || target.closest('dialog,input,select,textarea,[contenteditable],[data-native-cursor]')
        || window.getSelection()?.type === 'Range') {
        hide();
        return;
      }
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) { x = targetX; y = targetY; }
      const control = target.closest('[data-cursor],a,button');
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
      window.removeEventListener('blur', hide);
      window.removeEventListener('keydown', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, []);
  return <div aria-hidden="true" className="experience-cursor" ref={ref}><span /></div>;
}
