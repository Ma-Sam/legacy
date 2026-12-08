# LEGACY Phase 03 implementation report

This update extends the existing engine on `main`. The Vite base, React Router basename, SPA fallback, and GitHub Actions workflow continue to target GitHub Pages at `/legacy/`.

## Checks and measurements

| Check | Result |
| --- | --- |
| `npm run build` | Passed with TypeScript and Vite. No oversized-chunk warnings. |
| `npm run lint` | Passed with zero errors and warnings. |
| `npm audit --omit=dev` | Passed with zero findings. |
| Entry JavaScript | 390.86 kB minified, 127.94 kB gzip. Previous entry was 395.20 kB minified, 129.42 kB gzip. |
| Home route | 14.28 kB minified, 4.83 kB gzip. |
| Largest deferred Three.js chunk | 375.32 kB minified, 102.45 kB gzip. |
| CSS | 43.64 kB minified, 10.67 kB gzip. |

Artifact sizes are Vite output measurements. No field Core Web Vitals or physical-device GPU measurements were collected.

## Browser verification

Edge production preview at `/legacy/` verified automatic load and reload, no opening on internal navigation, a single live audio source after a trusted gesture under a simulated autoplay block, and persistent accessible mute. The measured opening was 5.014 seconds. The source began at the elapsed 2.182-second position.

Desktop checks covered ten chapters, character segmentation, the gallery pin and linked horizontal movement, fullscreen navigation and Escape focus restoration, the custom cursor and magnetic displacement, route masks, product deep links and browser back and forward routing. Checkout was completed using synthetic details after category filtering and Quick Add. The demo confirmation cleared the cart.

Mobile emulation with reduced motion verified automatic release, native pointer and scrolling behavior, no gallery pin, no opening shader, and native horizontal overflow. Local production assets and the fallback document resolved at the GitHub Pages base. The desktop and mobile flow reported no uncaught runtime exceptions.

Edge with software WebGL verified the full-motion opening shader, viewport activation and labeling for the 3D sample, visible OGL pointer displacement, and the lookbook hotspot update. This run reported no uncaught runtime exceptions.

## Content and implementation limits

- The original logo PNG, catalog imagery, garment construction photography and garment GLBs were unavailable. The opening and navigation use the temporary mark, and the campaign and sample geometry are labeled.
- Fullscreen navigation and route entry use branded masks. A separate outgoing route animation is represented by the branded loading state when a destination chunk suspends.
- The lookbook uses multiple crops of the supplied generated campaign and links to related catalog pieces.
- Authentication, checkout and the newsletter remain demos. There is no live payment, order fulfillment or mailing-list submission.

## Phase 04 creative interaction update

The homepage now includes a shared input and audio-reactivity scheduler, elastic preview cursor, OGL flow field, cloth and particle studies, pointer spotlight, draggable collection strip, and catalog-connected 3D wardrobe. The three hanger controls stay available with static media when the GPU study is unavailable. The developer lab is excluded from the production module graph.

- Production build and lint passed. The production dependency audit returned zero findings. The build emitted no oversized-chunk warnings.
- Desktop Edge verified the first-visit opening, GPU fluid readback, cursor preview, kinetic text, gallery drag, nonzero cloth deformation, R3F rack, wardrobe size add, image and fallback logo particles, spatial route mask, and demo checkout through confirmation.
- Reduced-motion touch emulation verified static fallbacks, mobile menu and lookbook navigation, and native gallery overflow. The desktop and mobile runs reported no uncaught runtime errors. The developer lab verified reusable cloth switching, vertical overflow and Arabic text kept intact alongside Latin character splitting.
- The entry is 394.38 kB minified and 128.90 kB gzip. Cache-disabled transfer was 461,430 bytes through the desktop opening and 739,376 bytes through the tested story and checkout flow. The software WebGL sample returned 57 frame callbacks in two seconds with a 76.4 ms p95 interval. See [WebGL performance](WEBGL_PERFORMANCE_REPORT.md) for context.
- The previously deployed audio fix was rechecked on the public site before the visual analyser was integrated. Post-master RMS measured 0.145 for the opening and 0.047 for the menu after trusted activation.

### Partial and asset-dependent work

- The fluid is a small advection and diffusion study. The particles use Canvas 2D, and full-resolution GPU particle morphing is outside this implementation.
- The storefront gallery uses finite native overflow with wrapping controls. The vertical configuration is demonstrated in the lab. The images are crops from the currently supplied campaign.
- The wardrobe shows sample geometry and catalog sizes. Verified garment GLBs, color data and original brand mark are pending. The rack selection and rotation are interactive, with no assembly of verified garment components.
- The route reveal uses a folded mask and depth animation. Outgoing navigation retains the existing branded loading state. A liquid simulation between live outgoing and incoming pages is outside this implementation.
- Demo authentication, checkout and newsletter behavior remain in place.

## TRACE REMAINS release

The homepage stages After Hours against obsidian negative space and gives the signature a directional outline echo. The opening uses the existing five-second score and adds architectural silhouettes and bass-driven light diffusion. The hero uses Phase 04 velocity feedback with a new GLSL metallic presentation pass. The catalog and wardrobe still use the existing inventory and shopping flow. Product page headings and size-selection semantics were refined. The unused Drei dependency was removed, clearing its transitive production audit findings.

See [art direction](LUXURY_ART_DIRECTION.md), [materials](MATERIAL_SYSTEM.md), [lighting](CINEMATIC_LIGHTING_SYSTEM.md) and [measured frame intervals](WEBGL_PERFORMANCE_REPORT.md). Browser captures are in [screenshots](screenshots/).

The official logo, catalog photography and garment GLBs remain outstanding. The new lighting uses procedural reflections. Optical refraction of the live page, logo-specific GPU reconstruction, synchronized live outgoing page compositing and a general-purpose volumetric lighting stack remain outside this release.

Chrome testing confirmed a five-second document opening, no intro replay during shopping route changes, live shader output, a decaying pointer echo and nonzero analyser data after trusted browser activation. The 390 × 844 touch and reduced-motion run used the 780-pixel image without a fluid canvas or horizontal overflow. Both the desktop and mobile flows selected XS, added one item to the cart and reached the checkout form without uncaught errors. The production build and lint passed and the production audit returned zero findings.
