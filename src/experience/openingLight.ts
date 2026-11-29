import { Mesh, Program, Renderer, Triangle } from 'ogl';

export function createOpeningLight(host: HTMLElement) {
  const renderer = new Renderer({ dpr: 1, alpha: true, antialias: false });
  const { gl } = renderer;
  if (!gl) return;
  const time = { value: 0 };
  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    transparent: true,
    uniforms: { uTime: time },
    vertex: `
      attribute vec2 uv, position;
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }
    `,
    fragment: `
      precision mediump float;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - .5;
        float t = uTime;
        float wave = (p.y + .19 * p.x + .025 * sin(15. * p.x - 6. * t)) * 18.;
        float edge = exp(-wave * wave);
        float impact = exp(-6. * abs(t - 2.));
        float gate = smoothstep(.8, 1.2, t) * (1. - smoothstep(3.5, 4.2, t));
        float flicker = .6 + .4 * sin(23. * p.x - t * 9.);
        float light = edge * gate * (.11 * flicker + .29 * impact) * (1. - smoothstep(.05, .57, length(p)));
        gl_FragColor = vec4(.83, .83, .83, light);
      }
    `,
  });
  const mesh = new Mesh(gl, { program, geometry });
  const canvas = gl.canvas as HTMLCanvasElement;
  host.append(canvas);
  const resize = () => renderer.setSize(Math.min(560, host.clientWidth), Math.min(340, host.clientHeight));
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  return {
    render(seconds: number) {
      if (gl.isContextLost()) return;
      time.value = seconds;
      renderer.render({ scene: mesh });
    },
    dispose() {
      observer.disconnect();
      program.remove();
      geometry.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
}
