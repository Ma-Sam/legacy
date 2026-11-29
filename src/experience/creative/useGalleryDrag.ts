import { useEffect, type RefObject } from 'react';
import { interaction } from '../interaction';

export function useGalleryDrag(ref: RefObject<HTMLElement | null>, axis: 'x' | 'y' = 'x', reduced = false) {
  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    let held: number | undefined;
    let start = 0, position = 0, previous = 0, time = 0, speed = 0, dragged = false, ignoreUntil = 0;
    let stop: (() => void) | undefined;
    const page = (event: PointerEvent) => axis === 'x' ? event.clientX : event.clientY;
    const read = () => axis === 'x' ? node.scrollLeft : node.scrollTop;
    const write = (value: number) => { if (axis === 'x') node.scrollLeft = value; else node.scrollTop = value; };
    const cancel = () => { stop?.(); stop = undefined; delete node.dataset.dragging; };
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary || event.pointerType === 'touch') return;
      cancel();
      held = event.pointerId;
      start = previous = page(event);
      position = read();
      time = performance.now();
      speed = 0; dragged = false;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== held) return;
      const point = page(event);
      if (!dragged && Math.abs(point - start) < 7) return;
      if (!dragged) node.setPointerCapture(event.pointerId);
      dragged = true;
      node.dataset.dragging = 'true';
      const now = performance.now();
      speed = (previous - point) / Math.max(6, now - time);
      time = now; previous = point;
      write(position + start - point);
      event.preventDefault();
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== held) return;
      held = undefined;
      if (!dragged) return;
      ignoreUntil = performance.now() + 280;
      const age = performance.now() - time;
      speed = age < 75 ? Math.max(-2.8, Math.min(2.8, speed)) : 0;
      let destination = read();
      stop = interaction.subscribe((_, dt) => {
        destination += speed * dt * 1000;
        const max = axis === 'x' ? node.scrollWidth - node.clientWidth : node.scrollHeight - node.clientHeight;
        write(destination);
        speed *= Math.pow(.87, dt / .0167);
        if (Math.abs(speed) < .06 || destination < 0 || destination > max) cancel();
      });
    };
    const click = (event: MouseEvent) => {
      if (event.detail > 0 && performance.now() < ignoreUntil) {
        event.preventDefault(); event.stopPropagation();
      }
    };
    const noImageDrag = (event: DragEvent) => event.preventDefault();
    node.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    node.addEventListener('click', click, true);
    node.addEventListener('dragstart', noImageDrag);
    return () => {
      cancel();
      node.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      node.removeEventListener('click', click, true);
      node.removeEventListener('dragstart', noImageDrag);
    };
  }, [ref, axis, reduced]);
}
