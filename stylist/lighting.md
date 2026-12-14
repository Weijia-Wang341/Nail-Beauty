# Nail Muse photo guide

The studio can preview the same design on a hand in 2D and on a generic curved nail in 3D. The hand detector estimates fingertip position. The stylist matches a catalog using rules. Neither component learns from uploaded photos. The renderer uses simulated lighting and does not measure the customer's nail curvature.

## What to shoot

Use one hand with the same manicure for a set. Assign it a code such as M001. Take the following twelve views as a first experiment. A top view looks straight down at the nails. A three-quarter view looks diagonally across them. A profile shows the free edge and curve from the side.

| Light | Top | Three-quarter | Profile |
| --- | --- | --- | --- |
| Soft daylight | Base color | Shape of reflection | Curve |
| Direct sun | Glitter | Bright highlights | Tip thickness |
| Open shade | Color shift | Diffuse reflections | Sidewalls |
| Warm indoor | Color cast | Ring reflections | Shine |

Add a partial shadow across the same nails. Capture a bare-hand baseline before painting. Keep the hand still, mark camera positions and vary one thing at a time. Keep the same lens and distance. Lock white balance and exposure for each series and include a gray card frame when possible. Store the original files without beauty filters. Repeat across different hand proportions, skin tones, finishes and lengths. Never use a person's skin tone to determine which styles they may choose.

## Label and check privately

Use the [CSV header](labels-template.csv), one file per row. Keep images and filled labels outside the site and Git repository. Set up a folder with `images/` and `labels.csv`. Give each wearer a random subject ID and keep a consistent set ID across the views of one manicure. Use `unknown` when unsure. Keep release documents separate and record an opaque reference only. Avoid names, faces, contact details and GPS data in shared copies.

Use `reference_only` as the default. Use `training_approved` only when the source rights and the wearer's permission specifically cover model training. Mark withdrawn photos `excluded` and remove them from all future exports. Track past exports for follow-up. Review permission to display images separately.

Run `python3 tools/check_sets.py "/path/to/My Sets"` from the project directory. This read-only check reports unmatched files, repeated file hashes, missing fields, permission flags and coverage. It cannot verify releases, visually detect near duplicates or tell whether an angle is labeled correctly. A complete grid is a suggestion, never a minimum for submitting photos.

## How the images could help

1. **Check the preview.** Compare the same polish across lighting before adjusting the simulated material. Compare the silhouette, highlight position and width, shadow edge and relative brightness of glitter. Use known camera poses and a scale reference to fit curvature. Keep the base color fixed when varying light.
2. **Improve recommendations.** Ask a nail artist to label what worked, what to change and why. Add approved advice to the recipe library. A future search tool could retrieve comparable cases by length, finish and user preference. Evaluate suggestions with blinded side-by-side choices.
3. **Train for a specific problem.** For better fit, annotate each nail boundary, finger and visibility and train a segmentation model. For appearance, use paired bare and painted views with known lighting and pose to fit material parameters and compare against an unseen angle. For preferences, collect choices between alternatives and reasons. Store approved files in private storage and version the manifest. Keep one wearer's sessions together when splitting training and evaluation. Verify permissions before a separate training job and evaluate on new hands before adopting any changes.

## Lighting references

Public references guide observation only. The following study pages are linked for human review. No images from these pages ship in the app.

- Compare the two gold manicures in Lori’s [closer view](https://commons.wikimedia.org/wiki/File:New_Year_Nails_%282%29.jpg) and [angled view](https://commons.wikimedia.org/wiki/File:New_Year_Nails.jpg). Look for moving specular streaks against fixed glitter. The camera and lighting are uncontrolled.
- Compare [a French manicure with a ring-finger accent](https://commons.wikimedia.org/wiki/File:French_Manicure_with_Glitter_nail_art_on_ring_finger.jpg) with the same pattern applied to all nails in the editor. Check finger identity and how much space a tip uses.
- [Blue Pluto’s Angel Kiss review](https://blueplutoblog.wordpress.com/2016/07/25/color-club-angel-kiss-review/) shows indirect daylight, direct sunlight.
- [Newsie Nail Novice’s Cygnus Loop Holo review](https://tracihatling.blogspot.com/2014/03/swatches-and-review-of-ilnp-cygnus-loop.html) shows direct sunlight, vehicle shade, outdoor indirect light.
- [Noae Nails’ Lulu review](https://noaenails.com/index.php/swatch-of-ilnp-lulu-fall-2015/) shows direct sunlight, shade.

