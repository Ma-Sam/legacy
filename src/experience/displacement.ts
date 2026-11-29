import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';

const vertex = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }
`;
const fragment = `
precision mediump float;
uniform sampler2D uImage;
uniform vec2 uPointer;
uniform vec2 uCover;
uniform float uPower;
uniform float uMode;
uniform float uVelocity;
varying vec2 vUv;
void main() {
  vec2 source = (vUv - .5) * uCover + .5;
  vec2 delta = vUv - uPointer;
  float radial = exp(-dot(delta, delta) * 13.);
  vec2 offset = vec2(sin(vUv.y * 31.), cos(vUv.x * 19.)) * radial * uPower * .03;
  vec2 bent = clamp(source + offset + vec2(0., uVelocity * radial * .012), 0., 1.);
  vec3 rgb = texture2D(uImage, bent).rgb;
  if (uMode > .5) {
    rgb.r = texture2D(uImage, clamp(bent + vec2(radial * uPower * .011, 0.), 0., 1.)).r;
    rgb.b = texture2D(uImage, clamp(bent - vec2(radial * uPower * .011, 0.), 0., 1.)).b;
  }
  gl_FragColor = vec4(rgb, 1.);
}
`;

export function createDisplacement(host: HTMLElement, image: HTMLImageElement, rgb: boolean) {
  if (!image.complete || !image.naturalWidth) return;
  const renderer = new Renderer({ dpr: Math.min(devicePixelRatio, 1.25), antialias: false });
  const gl = renderer.gl;
  if (!gl) return;
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.className = 'distortion-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const texture = new Texture(gl, { image, generateMipmaps: false });
  const pointer = [0.5, 0.5];
  const cover = [1, 1];
  const strength = { value: 0 };
  const velocity = { value: 0 };
  const geometry = new Triangle(gl);
  const program = new Program(gl, { vertex, fragment, uniforms: {
    uImage: { value: texture }, uPointer: { value: pointer }, uCover: { value: cover },
    uVelocity: velocity, uPower: strength, uMode: { value: rgb ? 1 : 0 },
  } });
  const mesh = new Mesh(gl, { geometry, program });
  host.append(canvas);
  let frame = 0;
  let target = 0;
  let lastScroll = window.scrollY;
  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    const ratio = (width / height) / (image.naturalWidth / image.naturalHeight);
    cover[0] = Math.min(1, ratio);
    cover[1] = Math.min(1, 1 / ratio);
    renderer.setSize(width, height);
  };
  const tick = () => {
    frame = 0;
    if (document.hidden) { target = strength.value = 0; canvas.style.opacity = '0'; return; }
    strength.value += (target - strength.value) * 0.2;
    velocity.value *= 0.74;
    canvas.style.opacity = String(strength.value);
    renderer.render({ scene: mesh });
    if (Math.abs(target - strength.value) > 0.012 || Math.abs(velocity.value) > 0.015) frame = requestAnimationFrame(tick);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || gl.isContextLost()) return;
    const box = host.getBoundingClientRect();
    pointer[0] = (event.clientX - box.left) / box.width;
    pointer[1] = 1 - (event.clientY - box.top) / box.height;
    target = 1;
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const leave = () => { target = 0; if (!frame) frame = requestAnimationFrame(tick); };
  const scroll = () => {
    const y = window.scrollY;
    const jump = y - lastScroll;
    lastScroll = y;
    if (!target || document.hidden || gl.isContextLost()) return;
    const bounds = host.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight) { leave(); return; }
    velocity.value = Math.max(-1, Math.min(1, jump / 38));
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const contextLost = () => { cancelAnimationFrame(frame); frame = 0; target = 0; canvas.style.opacity = '0'; };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerleave', leave);
  window.addEventListener('scroll', scroll, { passive: true });
  canvas.addEventListener('webglcontextlost', contextLost);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    host.removeEventListener('pointermove', move);
    host.removeEventListener('pointerleave', leave);
    window.removeEventListener('scroll', scroll);
    canvas.removeEventListener('webglcontextlost', contextLost);
    geometry.remove();
    program.remove();
    gl.deleteTexture(texture.texture);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  };
}
