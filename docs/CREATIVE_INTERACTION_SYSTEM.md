# Creative interaction system

`interaction.ts` owns one animation frame scheduler and a mutable frame snapshot. The provider attaches native pointer, drag, scroll, media-query and visibility listeners once. ScrollTrigger and Lenis continue to own timeline progress and smooth scrolling. The shared frame reads the existing post-master analyser and supplies smoothed low and higher frequency bands.

The cursor subscribes while it has an eligible fine pointer target. It uses spring-like velocity, directional stretch, a lagging trail, pointer attraction and a short click ripple. Selected links attach a campaign preview through `data-cursor-preview`. Native text entry, selection, keyboard use and touch remain available.

Creative surfaces use IntersectionObserver to load and subscribe. GPU fluid advection, particle sampling and cloth mesh drawing live in deferred chunks. A visible hero fluid study runs two small WebGL passes only while there is useful motion or fading ink. Offscreen and inactive-tab surfaces stop drawing and route unmount disposes their resources.

The wardrobe 3D layer reuses the existing ProductViewer and ClothingScene. A rack holds catalog-driven selectable hangers. Keyboard and touch users can select the same products from ordinary buttons. The size selector and Add to Cart use the existing catalog and cart interfaces.

The development route `/legacy/__lab` exposes the shared studies, vertical gallery, warp grid, spotlight, kinetic typography, magnetic buttons and sound trigger. Vite eliminates the route and laboratory module from production.
