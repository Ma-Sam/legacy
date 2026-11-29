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
