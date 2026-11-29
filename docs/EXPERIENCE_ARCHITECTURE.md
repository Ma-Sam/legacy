# LEGACY experience architecture

`ExperienceProvider` sits above the router under the existing language, authentication and cart providers. Route changes preserve these providers. The app keeps the `/NexusClothes/` base. Vite emits a copy of the built shell as `404.html` so GitHub Pages can render direct product links. GitHub Pages may still send HTTP 404 for a valid deep link served through that fallback.

- `settings.ts` reads input capabilities, reduced motion and saved preferences. The header exposes sound, volume, effects and intro replay.
- `Cursor.tsx` interpolates pointer input on demand and resolves labels from `data-cursor` and `data-cursor-label`. Use `data-native-cursor` for copy and controls that need the platform pointer.
- `Magnetic.tsx` provides native buttons and router links with pointer-driven inner movement.
- `Intro.tsx` runs a five-second GSAP timeline in a native modal dialog. The sequence auto-plays once per session and can be skipped or replayed. The reduced-motion sequence uses static artwork and short opacity fades. `openingLight.ts` renders a low-resolution WebGL light layer behind the logo, with CSS grain and streaks available independently.
- `audio.ts` owns both the storefront cues and the stereo opening score synthesized by `openingScore.ts`. A saved opt-in permits an autoplay attempt, while the Enable Sound control supplies a user gesture when required. The audio buffer starts at the current timeline position. Replay resets the score and visuals to zero. Backgrounding pauses the opening and suspends audio.
- `SmoothScroll.ts` owns the single Lenis instance and GSAP ticker connection. `MotionEngine.tsx` loads ScrollTrigger and SplitType on capable desktop devices and scopes animation cleanup to Home. Touch scrolling stays native.
- `RouteExperience.tsx` owns Suspense, route masks, focus, and in-memory back/forward scroll positions. Query-only storefront updates retain their current position.
- `Effects.tsx` provides accessible text and image treatments. The OGL displacement renderer loads only after pointer intent and releases GPU resources when unmounted.
- `WebGL.tsx` retains static imagery and loads the R3F scene on request. The turntable accepts a model URL, caps DPR, pauses offscreen and shows a fallback if WebGL fails.

Run `npm install` and `npm run dev` from the repository. Open the base path printed by Vite. Build with `npm run build` and serve `dist` under the configured base path.
