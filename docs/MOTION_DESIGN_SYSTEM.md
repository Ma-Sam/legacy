# LEGACY motion design system

[Motion tokens](../src/experience/motionTokens.ts) define the shared reveals, mask easing, stagger, scroll response, parallax and pointer attraction. Large gestures belong to the opening, menu, collection pin and route mask. Product labels, prices, Quick Add, form controls and checkout remain stable.

| Primitive | Implementation |
| --- | --- |
| KineticTypography, LineReveal, CharacterStagger | Accessible unsplit text plus a visual character layer. GSAP scrubs each clipped line, and SplitType restores the source DOM when Home unmounts. |
| TextReveal, SplitText, MaskedText, ScrambleText, AnimatedMarquee | Existing text effects in `Effects.tsx`. Nonessential loops pause in hidden tabs. |
| ImageReveal, ParallaxImage, MotionBlur, NoiseOverlay | Image-only transforms and restrained grain. Paragraphs and shopping controls retain contrast. |
| ImageSequence | Crossfades between crop selections with a stable aspect ratio. The supplied campaign supplies the current images. |
| HorizontalGallery, PinnedSection, ScrollProgress | Native overflow with controls and a separate desktop ScrollTrigger pin. |
| MagneticButton, MagneticLink | Pointer moves the inner content. The interactive hit area stays fixed. |
| HoverDisplacement, LiquidDistortion, RGBShift | OGL takes pointer and scroll input after pointer intent, with a CSS image fallback. |
| CinematicMask | Framer Motion covers and reveals internal destination changes with the same brand mark as the loader. |

The cursor is mounted for fine pointers with full motion. It follows pointer intent with inertia, attraction for magnetic controls, and labels from `data-cursor`. Native interaction remains available on touch, keyboard focus, selections and inputs. Reduced motion comes from the OS preference.

## Phase 04 primitives

Kinetic lines add pointer and scroll-velocity response, restrained stretch and variable weight where the font supports it. SplitType skips Arabic script, and the Arabic run carries its language and direction without added character spacing. The cursor adapts to pointer direction, and the route reveal uses a folded polygon and depth movement with the existing timing token.

Spotlight, fluid, particle and cloth studies avoid interactions that convey required commerce information only by motion. The collection strip keeps native overflow with drag inertia and wrapping arrow destinations. Keyboard and touch retain the ordinary controls.

## TRACE REMAINS

The live wordmark stays stable. A separate outline echo tracks opposite the pointer velocity and decays with a 160 ms time constant. Only the visible signature subscribes to the shared scheduler. Cursor inertia uses the existing centralized token and the fluid highlight approaches its target with a 140 ms time constant. The opening still uses the shared score cues at 0, 1, 2, 3, 4 and 5 seconds.
