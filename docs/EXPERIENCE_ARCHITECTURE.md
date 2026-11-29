# LEGACY experience architecture

`ExperienceProvider` is mounted once above React Router and beneath the existing language, account and cart providers. It mounts the cinematic opening on every new document. Route navigation keeps the provider alive. There are no standard experience settings or opening playback controls.

The opening uses a five-second monotonic clock shared by GSAP and the synthesized Web Audio score. A separate deadline closes the native dialog even if a dynamic import or visual asset fails. The light layer is optional and follows the same clock. Reduced-motion visitors receive a static opening with opacity fades. The route remains accessible when audio or graphics are unavailable.

The single AudioEngine attempts playback by default and honors the dedicated persisted mute flag. Trusted mouse, touch and keyboard handlers synchronously create or resume the single AudioContext. Device state changes reconcile audio independently of React and GSAP. The intro registers its monotonic clock as soon as it mounts, so an unlocked device starts the score at the current position. The latest eligible interaction cue is retained briefly if a device is still starting. Muting or hiding the page clears cues and zeros the master gain. The engine stops audio sources on teardown and closes the context after a real unmount, allowing StrictMode to reattach it first. The mute button exposes its state through `aria-pressed`.

The fullscreen menu uses a native dialog for focus containment and Escape handling, CSS masks for entry and exit, and real router links. The cursor moves into the native dialog's top layer while it is open. Route masks and loaders use the original-brand component. Scroll positions are keyed to history entries.

Lenis owns smooth scrolling through one GSAP ticker. Home lazily initializes ScrollTrigger and SplitType, and disposes its context on navigation. The 3D story uses viewport activation and pauses its frame loop offscreen and in hidden tabs. Product detail still allows an explicit 3D preview. OGL image renderers load on pointer intent and fall back to static images.

GitHub Pages deploys the Vite output under `/legacy/` with the React Router basename `/legacy`. Both the build and the existing workflow produce the equivalent `404.html` SPA document for deep links. GitHub Pages can return HTTP 404 while serving that document.

## Phase 04 interaction layer

The provider attaches the shared interaction scheduler and the post-master visual analyser. Audio activation and the destination connection keep their existing ownership. Home renders deferred viewport studies, and the cursor now loads after the opening for a fine pointer. The development-only laboratory reuses storefront components.

See [Creative interaction system](CREATIVE_INTERACTION_SYSTEM.md) and [WebGL performance report](WEBGL_PERFORMANCE_REPORT.md).
