# LEGACY assets

| Asset | Status and import path |
| --- | --- |
| Original LEGACY mark | Missing from the checkout. Add the unmodified master as `public/legacy-logo.png`. Confirm it has adequate contrast in both the dark intro and light navigation or supply approved inverse artwork. |
| Campaign editorial | Generated for this transformation. `public/campaign.webp` and `public/campaign-small.webp` are used for responsive editorial layouts. The lookbook uses alternate crops of the same image. |
| Catalog photography | Catalog entries still supply `placeholder` images. Product cards and detail pages show labeled category illustrations. Update `images` in `src/data/products.ts` with approved product front, back and detail images. Use optimized WebP or AVIF and keep consistent aspect ratios. |
| Garment models | No GLB or glTF was supplied. The 3D study uses explicitly labeled extruded sample geometry. For each real garment, assign a Vite base-aware URL to the optional `Product.modelUrl`. Use a centered, single-file GLB with a modest polygon count, baked material maps and 1K or 2K textures. Confirm appearance and scale on a mobile GPU. External compression decoders would need separate setup. |
| Sound | Procedural Web Audio cues and a five-second stereo brand score generated at runtime. No audio files or third-party samples are required. |

Replace demo images and models before merchandising. Configure a real authentication provider, payment service, and newsletter integration for production commerce.
