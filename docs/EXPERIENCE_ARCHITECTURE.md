# LEGACY experience architecture

`ExperienceProvider` is mounted once above React Router and beneath the existing language, account and cart providers. It mounts the cinematic opening on every new document. Route navigation keeps the provider alive. There are no standard experience settings or opening playback controls.

The opening uses a five-second monotonic clock shared by GSAP and the synthesized Web Audio score. A separate deadline closes the native dialog even if a dynamic import or visual asset fails. The light layer is optional and follows the same clock. Reduced-motion visitors receive a static opening with opacity fades. The route remains accessible when audio or graphics are unavailable.

The single AudioEngine attempts playback by default, honors the persisted mute flag, and retries on trusted pointer or key events if needed. It starts the opening buffer at the elapsed position and prevents duplicate sources. The global mute button exposes its toggle state through `aria-pressed`. The engine suspends on hidden documents and preserves conservative gain and hover throttling.

The fullscreen menu uses a native dialog for focus containment and Escape handling, CSS masks for entry and exit, and real router links. The cursor moves into the native dialog's top layer while it is open. Route masks and loaders use the original-brand component. Scroll positions are keyed to history entries.

Lenis owns smooth scrolling through one GSAP ticker. Home lazily initializes ScrollTrigger and SplitType, and disposes its context on navigation. The 3D story uses viewport activation and pauses its frame loop offscreen and in hidden tabs. Product detail still allows an explicit 3D preview. OGL image renderers load on pointer intent and fall back to static images.

GitHub Pages deploys the Vite output under `/legacy/` with the React Router basename `/legacy`. Both the build and the existing workflow produce the equivalent `404.html` SPA document for deep links. GitHub Pages can return HTTP 404 while serving that document.
