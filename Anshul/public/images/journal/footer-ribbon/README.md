# Footer ribbon scene

Generated with the built-in imagegen tool using the supplied Makima references
and the existing ivory cat reference. Original PNGs are retained alongside
1440 x 480 WebP delivery assets. Every image uses the same 3:1 registration.

## Prompt set

- Still: Wide hand-painted anime footer, Makima seated calmly on the left with
  the reference ivory cat on the right playing with a rose ribbon. Warm peach,
  pink, beige and brown palette, generous empty space, no text or flowers.
- Background: Remove only the cat and ribbon from the still. Preserve Makima,
  her seat, framing, lighting and paper background.
- Resting: Isolate the cat and ribbon on true transparency, retaining their
  full-canvas positions, proportions, detailed fur and palette. Sleepy eyes.
- Noticing: Open the eyes slightly toward the ribbon; keep the body fixed.
- Reaching: Raise the front paw gently toward the ribbon; keep torso and tail fixed.
- Batting: Tap the ribbon with the paw, with a small ripple in the ribbon.
- Returning: Relax the paw and eyelids, returning toward the resting pose.

Each pose was edited from a preceding registered transparent frame, with
instructions to preserve canvas, scale, identity and transparency. The ribbon
is included in the pose overlays so its wiggle stays synchronized with the paw.

## Integration

`components/landing/footer-ribbon-scene.tsx` owns the GSAP timeline. Makima and
the background use one static plate, so they never change between poses.
All six animation layers must decode before replacing the still. Failure keeps
the still visible. Offscreen and background tabs pause the timeline, and all
observers, listeners and GSAP state are cleaned up on unmount.

Below 768px and with reduced motion, only the still loads. Existing cat
pause/hide preferences apply. Artwork has a reserved aspect ratio and never
overlays the footer quote, credit or links.
