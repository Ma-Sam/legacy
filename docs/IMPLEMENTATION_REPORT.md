# LEGACY implementation report

The transformation is implemented in the existing storefront on `feature/immersive-experience`. The GitHub Pages base remains `/NexusClothes/`. Existing uncommitted dependency work and backup files were retained.

## Verification

| Check | Result |
| --- | --- |
| `npm run build` | Passed. TypeScript and Vite completed with no oversized-chunk warning. |
| `npm run lint` | Passed with zero errors or warnings. |
| `npm audit --omit=dev` | Passed with zero findings after compatible updates to React Router and the two affected fflate versions. The baseline reported eight affected dependency entries. |
| Edge desktop and mobile production preview | Verified modal entry and skipping, session persistence, all ten story sections, direct product links, category deep links, Quick Add, cart, demo checkout through confirmation, demo sign-in, mobile page width and reduced-motion fallbacks. No uncaught runtime exceptions. |
| Edge with software WebGL | Verified explicit sound enable, lazy hero canvas load and removal, OGL shader rendering on pointer movement, and direct product route rendering. No uncaught runtime exceptions. |

The initial shell inherited an overlong Windows PATH. The required npm scripts ran successfully after shortening PATH for the check process.

## Bundle and imagery

| Production measure | Baseline | LEGACY |
| --- | ---: | ---: |
| Entry JavaScript, minified | 1,383.52 kB | about 390 kB |
| Entry JavaScript, gzip | 396.87 kB | about 128 kB |
| Largest lazy Three.js chunk, minified | Included in entry | 375.32 kB |
| Responsive campaign asset | — | 18.6 kB mobile and 79.2 kB desktop |

These are Vite artifact sizes. Home loads separate route and motion modules. Three.js is loaded on viewer activation, and image displacement loads on pointer intent. No Lighthouse score, field Core Web Vitals, or physical-device GPU assessment was collected.

## Remaining gaps

- The original `public/legacy-logo.png` is absent. The storefront displays the plain brand name until that file is supplied.
- Official product photography and garment meshes are absent. The campaign photograph is generated, the catalog uses labeled category illustrations, and the 3D scene uses sample geometry.
- Existing cart, size selection, sorting, filtering, authentication and language infrastructure remain in use. The new campaign and experience copy is English. The source catalog has size variants.
- Account access, checkout and newsletter are demos. There is no live account verification, charge, order fulfillment or mailing list submission.
- The route animation is a branded reveal on navigation. The horizontal gallery uses native swipe, arrows and scroll-triggered entrance movement. An ambient sound bed is optional and was omitted.
