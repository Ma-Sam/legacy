# Homepage scrollytelling

| Chapter | Implementation |
| --- | --- |
| Entrance | Responsive campaign, oversized brand mark, pointer lighting and entrance cue. |
| Manifesto | Two masked lines with character-level scroll reveals. |
| Collection | Numbered, horizontally overflowing category cards. On wide and tall desktop viewports, one ScrollTrigger pin maps vertical progress to the native strip. Buttons, links and touch overflow remain available. |
| Details | Labeled campaign silhouette crop, parallax and image-only zoom. Verified construction photography is pending. |
| Motion | Viewport-activated React Three Fiber study with scroll camera and lighting, pointer depth and drag rotation. Sample geometry is labeled. |
| Lookbook | Crop transitions and a hotspot for a related catalog product. Generated editorial imagery is illustrative. |
| Drop | Four existing catalog entries with size-aware Quick Add. |
| Philosophy | Kinetic headlines, subtle grid, noise and marquee. |
| Store | A campaign link leads to the full filterable, sortable catalog. |
| Final frame | Newsletter demo, oversized mark and back-to-top action, followed by the existing storefront footer. |

The Home route owns its GSAP context from `useStoryMotion`. Desktop Lenis feeds ScrollTrigger through one shared ticker. Mobile, reduced motion and unsupported pointer environments use native vertical scrolling and manual collection overflow. The story pin uses an actual scroll range and does not intercept wheel gestures.

Campaign image paths use `import.meta.env.BASE_URL`. Catalog links are React Router links and menu anchor targets use matching chapter IDs. The route layer handles direct anchors after lazy content commits and restores browser history positions where available.

## Phase 04 chapters

The entrance adds a viewport-scoped GPU ink field. The manifesto uses shared pointer and scroll-velocity values. The collection retains its desktop pin and adds direct drag. The details chapter layers the campaign spotlight with a separate cloth experiment. The motion chapter adds a three-slot wardrobe and connected catalog sizing. The lookbook adds a scroll-sensitive campaign particle study. The philosophy and closing frame keep readable text, and the closing frame adds an optional particle echo around the exact shared mark component.

The particle fields respond continuously to section position, including backward scrolling. Audio cues are rate limited at selected section boundaries. The mobile and reduced-motion views retain static imagery, native scrolling, and the same catalog controls.
