import { Mesh, Program, RenderTarget, Renderer, Triangle } from 'ogl';
import type { StudyRenderer } from './Surface';

const vertex = `
attribute vec2 position, uv;
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position,0.,1.);}
`;

const step = `
precision mediump float;
uniform sampler2D uState;
uniform vec2 uPoint, uImpulse, uTexel;
uniform float uStrength, uClock, uDt, uInit, uBass;
varying vec2 vUv;
void main(){
  if(uInit>.5){gl_FragColor=vec4(.5,.5,0.,1.);return;}
  vec2 flow=texture2D(uState,vUv).rg*2.-1.;
  vec2 back=clamp(vUv-flow*uDt*.45,vec2(.003),vec2(.997));
  vec3 center=texture2D(uState,back).rgb;
  vec3 neighbors=(texture2D(uState,back+vec2(uTexel.x,0.)).rgb+
    texture2D(uState,back-vec2(uTexel.x,0.)).rgb+
    texture2D(uState,back+vec2(0.,uTexel.y)).rgb+
    texture2D(uState,back-vec2(0.,uTexel.y)).rgb)*.25;
  vec3 mixed=mix(center,neighbors,.16);
  vec2 d=vUv-uPoint;
  float r=length(d);
  float influence=exp(-dot(d,d)*43.)*uStrength;
  vec2 whirl=vec2(-d.y,d.x)*sin(r*43.-uClock*3.2);
  vec2 velocity=(mixed.rg*2.-1.)*.95+influence*(uImpulse*.33+whirl*(1.+uBass));
  float ink=max(0.,mixed.b*.955-.006)+influence*.21;
  gl_FragColor=vec4(clamp(velocity*.5+.5,.03,.97),min(ink,1.),1.);
}
`;

const finish = `
precision mediump float;
uniform sampler2D uState;
uniform float uBass;
varying vec2 vUv;
void main(){
  vec3 field=texture2D(uState,vUv).rgb;
  float seams=length(field.rg-.5);
  float glow=clamp(field.b*.64+seams*.5,0.,.56);
  gl_FragColor=vec4(vec3(.64+uBass*.18),glow);
}
`;

export function createFluid(host: HTMLElement): StudyRenderer | undefined {
  const renderer = new Renderer({ alpha: true, antialias: false, dpr: 1, powerPreference: 'low-power' });
  const gl = renderer.gl;
  if (!gl) return;
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const software = Boolean(debug && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))));
  const quality = software ? 72 : innerWidth >= 1150 && (navigator.hardwareConcurrency || 4) >= 6 ? 176 : 112;
  let input = new RenderTarget(gl, { width: quality, height: quality, depth: false });
  let output = new RenderTarget(gl, { width: quality, height: quality, depth: false });
  const geometry = new Triangle(gl);
  const state = { value: input.texture };
  const bass = { value: 0 };
  const point = { value: [0.5, 0.5] };
  const impulse = { value: [0, 0] };
  const strength = { value: 0 };
  const clock = { value: 0 };
  const dt = { value: 1 / 30 };
  const initialize = { value: 1 };
  const simulation = new Program(gl, { vertex, fragment: step, depthTest: false, depthWrite: false, uniforms: {
    uState: state, uBass: bass, uPoint: point, uImpulse: impulse, uStrength: strength, uClock: clock,
    uDt: dt, uInit: initialize, uTexel: { value: [1 / quality, 1 / quality] },
  } });
  const draw = new Program(gl, { vertex, fragment: finish, depthTest: false, depthWrite: false, uniforms: { uState: state, uBass: bass } });
  const sim = new Mesh(gl, { geometry, program: simulation });
  const plane = new Mesh(gl, { geometry, program: draw });
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.className = 'study-canvas';
  host.append(canvas);
  let oldWidth = 0, oldHeight = 0;
  let energy = 0;
  let elapsed = 0;
  return {
    render(frame, delta, bounds) {
      if (gl.isContextLost()) return;
      if (software) {
        elapsed += delta;
        if (elapsed < .05) return;
        delta = Math.min(.075, elapsed);
        elapsed = 0;
      }
      const width = Math.round(Math.min(software ? 320 : 820, bounds.width * frame.quality));
      const height = Math.round(Math.min(software ? 200 : 540, bounds.height * frame.quality));
      const resized = width !== oldWidth || height !== oldHeight;
      if (resized) {
        renderer.setSize(width, height);
        oldWidth = width; oldHeight = height;
      }
      const x = (frame.x - bounds.left) / bounds.width;
      const y = (bounds.bottom - frame.y) / bounds.height;
      point.value[0] = x; point.value[1] = y;
      impulse.value[0] = Math.max(-1, Math.min(1, frame.vx * .5));
      impulse.value[1] = Math.max(-1, Math.min(1, -frame.vy * .5));
      strength.value = x > 0 && x < 1 && y > 0 && y < 1
        ? Math.min(1, frame.speed * .34 + (frame.pressed ? .3 : 0) + frame.bass * .24) : 0;
      energy = energy * .91 + strength.value * .09;
      if (!resized && !initialize.value && energy < .003 && strength.value < .003) return;
      bass.value += (frame.bass - bass.value) * .16;
      dt.value = delta;
      clock.value += delta;
      state.value = input.texture;
      renderer.render({ scene: sim, target: output });
      initialize.value = 0;
      [input, output] = [output, input];
      state.value = input.texture;
      renderer.render({ scene: plane });
    },
    dispose() {
      simulation.remove(); draw.remove(); geometry.remove();
      for (const target of [input, output]) {
        gl.deleteFramebuffer(target.buffer);
        gl.deleteTexture(target.texture.texture);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
}
