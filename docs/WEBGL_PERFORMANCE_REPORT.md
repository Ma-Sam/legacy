# WebGL performance report

Phase 04 reuses the existing OGL, Three.js and R3F versions. No new dependencies were installed. The fluid uses two 72-, 112- or 176-pixel RGBA render targets and adaptive presentation dimensions. The cloth uses a 17-by-12 projected Verlet mesh with structural and diagonal constraints. The particle panels use low-resolution image sampling and Canvas 2D. They share a scheduler so the small simulations do not require a separate GPU context. R3F keeps its own on-demand viewport-aware scene loop.

OGL provides the framebuffer and material primitives needed for the fluid. Theatre.js was reviewed for authored timelines, and React Three Rapier for an R3F-compatible physics stack. They would add a second timeline authoring stack or a WASM physics dependency for interactions that already fit ScrollTrigger and the small cloth solver. Postprocessing would add a full-frame composer where the fluid pass and masks suffice. No upstream source code was copied.

- [OGL source and MIT license](https://github.com/oframe/ogl)
- [Theatre.js packages and licensing](https://github.com/theatre-js/theatre)
- [React Three Rapier peer compatibility and license](https://github.com/pmndrs/react-three-rapier)
- [Postprocessing package and Zlib license](https://github.com/pmndrs/postprocessing)

The Phase 04 production entry is 394.38 kB minified and 128.90 kB gzip. The preceding audio release was 392.70 kB minified and 128.30 kB gzip. The fluid, cursor and Canvas studies are separate chunks at 7.19 kB, 3.22 kB and 3.67 kB minified. The largest lazy chunk remains Three.js core at 375.32 kB minified and 102.45 kB gzip. No chunk-size warning was emitted.

## Measured browser behavior

A cache-disabled Edge production preview with software WebGL transferred 461,430 bytes over 25 completed requests through the desktop opening, and 739,376 bytes over 39 requests through the tested story, wardrobe and checkout flow. The emulated reduced-motion mobile flow transferred 418,488 bytes over 18 completed requests. These are CDP encoded transfer measurements from the tested local preview.

In a two-second post-interaction hero sample, the desktop returned 57 frame callbacks, with a 76.4 ms p95 interval and 82 ms of main-thread task time. A previous software run returned 14 callbacks before the low-resolution path and removal of the full-hero blur. GPU readback confirmed nonzero simulated ink after a pointer drag. Frame pacing in software WebGL remains variable. No physical mobile, hardware GPU or field performance measurement was collected.
