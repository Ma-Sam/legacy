import type { Study, StudyRenderer } from './Surface';
import { logoUrl } from '../settings';

type Particle = { x: number; y: number; shade: number; dx: number; dy: number };
type Point = { x: number; y: number; z: number; px: number; py: number; pz: number };

function sampleParticles(source: string | undefined, mark: boolean, update: (particles: Particle[]) => void) {
  const sample = document.createElement('canvas');
  sample.width = 128; sample.height = 66;
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  if (!ctx) return () => {};
  const read = () => {
    const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data;
    const particles: Particle[] = [];
    for (let y = 0; y < sample.height; y += 2) {
      for (let x = 0; x < sample.width; x += 2) {
        const index = (y * sample.width + x) * 4;
        const shade = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
        if (pixels[index + 3] <= 100 || (!mark && shade < 23)) continue;
        particles.push({ x: x / sample.width, y: y / sample.height, shade: mark ? 235 : shade, dx: 0, dy: 0 });
      }
    }
    update(particles);
  };
  const image = new Image();
  image.onload = () => {
    const scale = Math.min(sample.width / image.naturalWidth, sample.height / image.naturalHeight);
    const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
    ctx.drawImage(image, (sample.width - width) / 2, (sample.height - height) / 2, width, height);
    try { read(); } catch { /* A cross-origin image can remain as the static fallback. */ }
  };
  if (mark) image.onerror = () => {
    ctx.fillStyle = '#fff'; ctx.font = '900 29px Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LEGACY', 64, 33, 122);
    read();
  };
  if (source || mark) image.src = source ?? logoUrl;
  return () => { image.onload = null; image.onerror = null; };
}

function createParticles(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, study: 'mark' | 'image', source?: string) {
  let particles: Particle[] = [];
  let clock = 0;
  const cancel = sampleParticles(source, study === 'mark', (points) => { particles = points; });
  const render: StudyRenderer['render'] = (frame, dt, bounds) => {
    clock += dt;
    const { width, height } = canvas;
    const pointerX = (frame.x - bounds.left) / bounds.width * width;
    const pointerY = (frame.y - bounds.top) / bounds.height * height;
    const onscreen = pointerX >= 0 && pointerY >= 0 && pointerX <= width && pointerY <= height;
    const local = Math.max(0, Math.min(1, (frame.height - bounds.top) / (frame.height + bounds.height)));
    const amount = Math.max(0, Math.sin(local * Math.PI));
    const dissolve = amount * (study === 'image' ? 20 : 8);
    if (particles.length) canvas.parentElement?.parentElement?.style.setProperty('--particle-mix', amount.toFixed(3));
    ctx.clearRect(0, 0, width, height);
    for (const point of particles) {
      const x = point.x * width, y = point.y * height;
      const distance = Math.hypot(x - pointerX, y - pointerY);
      const force = onscreen ? Math.max(0, 1 - distance / 105) * (frame.pressed ? -40 : 43) : 0;
      const a = Math.atan2(y - pointerY, x - pointerX);
      const wave = Math.sin(point.x * 26 + point.y * 11 + clock * 2);
      point.dx += (force * Math.cos(a) + wave * (dissolve + frame.bass * 22) - point.dx) * .16;
      point.dy += (force * Math.sin(a) + Math.cos(point.y * 22 + clock) * dissolve - point.dy) * .16;
      ctx.fillStyle = `rgba(${point.shade},${point.shade},${point.shade},${study === 'mark' ? .8 : .91})`;
      ctx.fillRect(x + point.dx, y + point.dy, 1.8 + frame.treble, 1.8 + frame.treble);
    }
  };
  return { render, dispose: cancel };
}

function createCloth(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): StudyRenderer {
  const columns = 17, rows = 12, rest = .044;
  const points: Point[] = Array.from({ length: columns * rows }, (_, index) => {
    const x = (index % columns - 8) * rest, y = Math.floor(index / columns) * rest;
    return { x, y, z: 0, px: x, py: y, pz: 0 };
  });
  const links: [number, number, number][] = [];
  points.forEach((_, i) => {
    if (i % columns < columns - 1) links.push([i, i + 1, rest]);
    if (i < points.length - columns) links.push([i, i + columns, rest]);
    if (i % columns < columns - 1 && i < points.length - columns) links.push([i, i + columns + 1, rest * Math.SQRT2]);
  });
  let held = -1;
  let pressed = false;
  const render: StudyRenderer['render'] = (frame, delta, bounds) => {
    const width = canvas.width, height = canvas.height;
    const scale = Math.min(width, height * 1.3);
    const originX = width / 2, originY = height * .14;
    const targetX = ((frame.x - bounds.left) / bounds.width * width - originX) / scale;
    const targetY = ((frame.y - bounds.top) / bounds.height * height - originY) / scale;
    if (frame.pressed && !pressed && targetX > -.5 && targetX < .5 && targetY > -.14 && targetY < .66) {
      let nearest = .17;
      for (let i = columns; i < points.length; i++) {
        const node = points[i];
        const distance = Math.hypot(node.x - targetX, node.y - targetY);
        if (distance < nearest) { nearest = distance; held = i; }
      }
    }
    if (!frame.pressed) held = -1;
    pressed = frame.pressed;
    for (let i = columns; i < points.length; i++) {
      const p = points[i];
      const { x, y, z } = p;
      p.x += (x - p.px) * .94;
      p.y += (y - p.py) * .94 + delta * delta * .57;
      p.z += (z - p.pz) * .91 - z * .019;
      p.px = x; p.py = y; p.pz = z;
    }
    for (let iteration = 0; iteration < 5; iteration++) {
      for (const [a, b, length] of links) {
        const p = points[a], q = points[b];
        const x = q.x - p.x, y = q.y - p.y, z = q.z - p.z;
        const distance = Math.hypot(x, y, z);
        const correction = distance ? .48 * (distance - length) / distance : 0;
        if (a >= columns && a !== held) { p.x += x * correction; p.y += y * correction; p.z += z * correction; }
        if (b !== held) { q.x -= x * correction; q.y -= y * correction; q.z -= z * correction; }
      }
      if (held >= 0) {
        const p = points[held];
        p.x = Math.max(-.55, Math.min(.55, targetX));
        p.y = Math.max(.04, Math.min(.62, targetY));
        p.z = .11 + Math.min(.13, Math.abs(frame.vx) * .055);
      }
    }
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 1;
    const sx = (p: Point) => originX + (p.x + p.z * .32) * scale;
    const sy = (p: Point) => originY + (p.y - p.z * .28) * scale;
    for (let i = 0; i < points.length - columns; i++) {
      if (i % columns === columns - 1) continue;
      const p = points[i], q = points[i + 1], r = points[i + columns + 1], t = points[i + columns];
      const shade = Math.round(Math.max(27, Math.min(225, 108 + (q.z - p.z) * 1200 + frame.bass * 36)));
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath(); ctx.moveTo(sx(p), sy(p)); ctx.lineTo(sx(q), sy(q)); ctx.lineTo(sx(r), sy(r)); ctx.lineTo(sx(t), sy(t));
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  };
  return { render, dispose: () => {} };
}

export function createStudy(host: HTMLElement, study: Exclude<Study, 'fluid'>, source?: string): StudyRenderer | undefined {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'study-canvas';
  host.append(canvas);
  const effect = study === 'cloth' ? createCloth(ctx, canvas) : createParticles(ctx, canvas, study, source);
  return {
    render(frame, dt, bounds) {
      const width = Math.round(Math.min(700, bounds.width * frame.quality));
      const height = Math.round(Math.min(480, bounds.height * frame.quality));
      if (width !== canvas.width) canvas.width = width;
      if (height !== canvas.height) canvas.height = height;
      effect.render(frame, dt, bounds);
    },
    dispose() { effect.dispose(); canvas.remove(); },
  };
}
