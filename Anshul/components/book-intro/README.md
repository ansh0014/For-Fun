# Book intro

The homepage mounts `BookIntro` without changing the server-rendered portfolio.
Copy and chapter targets live in `config/book-intro.ts`. Research links to the
existing open-source section. The shared five-color palette lives in
`app/globals.css`; both theme modes retain warm paper backgrounds.

`book-renderer.ts` owns a Three.js renderer directly inside a React effect.
No additional React roots or deprecated clocks are created. GSAP drives
on-demand rendering, cover articulation, flexible sheets and camera framing.
The renderer uses beveled extruded boards, a curved spine, individual merged
paper edges, sewn headbands, generated linen/roughness/height maps,
independent front and inner cover materials, studio environment lighting,
shadow maps and contact/gutter occlusion. Cover lettering is mapped to the
outer face with normalized UVs. Printed page textures are paired with accessible
HTML navigation in the main React tree. Small screens use a readable HTML panel.

Skip, Escape and chapter selection fade into the portfolio and release all
owned geometries, materials, textures, shadow maps, environment render targets,
observers, listeners, timelines and the WebGL context. Replay creates a fresh
scene. Reduced motion and unavailable WebGL use a static HTML journal. Shared
hash links bypass the intro. Hidden tabs pause animation; DPR drops if renderUpdate my existing portfolio using the attached screenshots as references. Keep the current warm peach, pink, beige, and brown theme and preserve my existing portfolio content and layout.

CAT COMPANION
- Keep the same anime-style cat from my reference image.
- At the start of my coding journey, show a small version of the cat near the introduction.
- In the footer, add the cat playfully interacting with a clear “Go” symbol. Make the interaction playful and readable; don’t turn the symbol into a flower or another decoration.
- Animate the cat gently. Keep it out of the way of text and controls, and make it possible to pause or hide.
- Remove the footer flowers and other unrelated characters or emojis.

BOOK
Keep the book intro, but improve its realism substantially. The current book still looks like flat panels. Give it convincing hardcover thickness, a curved spine, visible layered pages, softly rounded corners, textured cover material, natural page curvature, accurate lighting, and soft contact shadows. Make sure the book stays correctly framed and its text is sharp and readable.

PAGE TURNS
Make page turns feel smooth and physical, with pages bending naturally around the binding. Add a subtle, realistic page-turn sound effect that plays only when a page actually turns. Include a mute control, respect the visitor’s sound preferences, and don’t play sound automatically on page load.

Use the existing technologies and project structure wherever possible. Keep the experience responsive and smooth, and preserve all existing working portfolio features. Make only the changes described above.
times repeatedly exceed the frame budget. A shared quality profile in
`book-quality.ts` selects 512px cloth maps, 1024 x 1365 cover maps,
512 x 720 page maps, 24 x 6 sheet subdivisions, anisotropy 4 and DPR up to
512 x 720 page maps, 24 x 6 sheet subdivisions, anisotropy 4 and DPR up to
1.5 on small screens or devices with four or fewer logical CPU cores.
Desktop keeps the full texture and geometry resolutions. Sustained frame
cadence or render submission times over 22ms reduce DPR to 1. This targets
smooth animation; actual frame rate depends on the device.

The foil uses separate linear metalness and roughness masks aligned with the
cover artwork and deboss map. Paper has independent fiber grain. Three-point
lighting, a tightly bounded shadow camera and three feathered contact-shadow
layers keep the book grounded. Output is explicitly sRGB with ACES filmic
tone mapping. Three.js 0.188 removed `PCFSoftShadowMap` and redirects it to
the now-soft `PCFShadowMap`; this module uses the supported name directly
instead of emitting the removal warning. No Fiber or Drei runtime is needed.

Development-only `?book-inspect=closed`, `half`, `open`, or `turn` allows repeatable
inspection. Open the journal to reach the requested opening pose; for `turn`,
then activate Turn page. These query controls are ignored in production.

Verify the closed cover, partial hinge rotation, open spread, page turns in
both directions, each chapter destination, Skip during animation, repeated
Replay, keyboard focus, mobile sizes, reduced motion, unavailable WebGL and
both saved theme preferences. Browser verification remains pending when the
local preview server is stopped at the user's request.
