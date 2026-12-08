import { Mesh, Program, Renderer, Triangle } from 'ogl';

export function createOpeningLight(host: HTMLElement) {
  const renderer = new Renderer({ dpr: 1, alpha: true, antialias: false });
  const { gl } = renderer;
  if (!gl) return;
  const time = { value: 0 };
  const bass = { value: 0 };
  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    transparent: true,
    uniforms: { uTime: time, uBass: bass },
    vertex: `
      attribute vec2 uv, position;
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }
    `,
    fragment: `
      precision mediump float;
      uniform float uTime, uBass;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - .5;
        float t = uTime;
        float wave = (p.y + .19 * p.x + .025 * sin(15. * p.x - 6. * t)) * 18.;
        float edge = exp(-wave * wave);
        float impact = exp(-6. * abs(t - 2.));
        float gate = smoothstep(.8, 1.2, t) * (1. - smoothstep(3.5, 4.2, t));
        float diffusion = exp(-wave * wave * .08);
        float flicker = .84 + .16 * sin(17. * p.x - t * 3.);
        float light = (edge * (.13 * flicker + .19 * impact) + diffusion * (.05 + uBass * .14))
          * gate * (1. - smoothstep(.05, .57, length(p)));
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
    render(seconds: number, energy: number) {
      if (gl.isContextLost()) return;
      time.value = seconds;
      bass.value = energy;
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
