# Nail Muse | Pilot notes

**First question for customers**  
Can you tell which shape and color you prefer on your own hand, and would you bring the preview to a nail appointment?

## Current pilot

The merged studio has per-finger editing, photo color sampling, effects, salon card export and a rotatable 3D polish sample. Use the [photo guide](stylist/lighting.md) to check how well the simulation matches finished manicures. Keep the originals and filled labels private. No training job runs on uploads.

## Next milestone • Recommend the whole look

Start with **nails and optional ring pairings**. First help the customer decide which design to wear. Then offer a realistic image of their favorite. Compare the single-nail 3D prototype with real samples before attempting full hand reconstruction.

### Owner checklist

- [ ] Pick five signature manicures and write a sentence about *why* each works. Include at least one design you would change for shorter nails. Use the [style library and examples](stylist/README.md).
- [ ] Ask a nail artist to check each recipe, shape, minimum length, available polish and possible substitutions. Decide whether ring suggestions should use a customer's own jewelry, generic styles or products you actually sell.
- [ ] Make five side-by-side examples where only one detail changes. Record which version you prefer, the reason and when you would switch your choice. See [the comparison template](stylist/comparisons.md).
- [ ] Choose a target market and languages. Collect recent local references in the [trend notebook](stylist/trends.md). Review monthly and retire dated suggestions.
- [ ] Try ten different customer requests with a stylist. Include a wide band, silver-only jewelry, no rings, a short length limit and mixed lighting. Use [the test cases](stylist/tests.md) to track mistakes.

These are planning documents. The current site still uses its existing catalog. The examples here are proposed starting points for your review.

### Development checklist

- [ ] Keep improving fit. Ask about daily activities, length limits, jewelry already being worn, preferred metal and whether the customer wants a quiet or eye-catching look. Let them skip any question.
- [ ] Return up to three editable options. Keep one close to the request, make another a practical variation, and offer a trend only if it fits. Include a one-line reason, optional ring pairing and a short note for the nail artist. Never redraw the customer's jewelry without a request.
- [ ] Connect approved salon notes to the stylist. Filter for customer restrictions and salon feasibility first. Rank by personal preferences next. Use trends to break ties. Let the customer change rings without resetting their nails.
- [ ] Start with structured text and on-device measurements. Add a server for any paid model calls, enforce usage limits there, and keep the existing local preview available. Get separate permission before sending a photo to a cloud service. Update the current photo privacy message before that feature ships.
- [ ] Compare a salon expert's choices against the recommendations and collect optional feedback after real appointments. Track preview accuracy independently of aesthetic preference.
- [ ] Test one optional photo edit for a chosen look. Check finger count, hand shape, skin texture, cuticles, lighting and existing rings. For 3D, evaluate guided front, side and angled views for a whole hand. Budget for geometry, materials and rendering separately.

## How to run a test

1. Try a sample hand. Keep the color fixed and compare short oval with long almond. Tap **Compare** to return to the bare hand.
2. Open **Upload your hand photo**. Try detection with the example first, then try a new photo in daylight. Include a little space beyond the nails and the wrist. Note how many nails need manual adjustment.
3. Use **Style me with AI**. Try “short oval burgundy French tips for a dinner date” or choose a shade from a reference photo. Ask whether the result reflects the request and whether the explanation helps.
4. Try a design from **Inspiration**, save a favorite, then download the image. Ask a nail artist what they would need to reproduce it.
5. After the appointment, ask which details matched and which differed. Record comments about color, length, shape, lighting and fit separately. Get permission before collecting any photos for research.

## How this pilot works

- The sample photos are AI-generated. Their nail locations were set by hand. The opening Black Cherry manicure uses a matching styled photograph. Other combinations are shaded 2D drawings over a bare hand.
- On a personal photo, a local MediaPipe model estimates landmarks for one hand. The app derives nail positions, applies adjustable overlays and samples brightness near the cuticles. Cropped, overlapping or curled fingers can give inaccurate placements. The tool does not remove existing polish or shorten natural nails.
- The stylist ranks a small catalog using mood, matching words, brightness contrast and the ratio of fitted nail length to width. The photo color picker samples one shade. The pilot does not interpret an entire inspiration image, generate original nail art with a language model, or reconstruct 3D hands.
- Photos stay in browser memory during use. Saving a look stores design settings in local storage on the current browser and site. A download creates an image file on the customer's device. The private test site has no customer accounts or shared gallery.
- To preview locally, serve the `dist` directory over HTTP. Run `python3 -m http.server 5183 --bind 127.0.0.1 --directory dist` from this folder. Open [the local studio](http://127.0.0.1:5183/). Use a recent browser with WebAssembly SIMD for automatic detection. Manual placement remains available when the model cannot load.

## Add your salon's designs

Edit [the design library](dist/library.js). Add new shades at the end of `colors` so existing color numbers stay stable. The gallery rows list the name, zero-based shade number, shape, length, finish, art, sample hand, mood and search terms. Choose values from `options`. Available sample hands are `light`, `natural` and `deep`. The first four recipes are featured in the studio.

```js
['Sunday Rose', 1, 'Oval', 'Short', 'Glossy', 'Solid', 'natural', 'Minimal', 'everyday work rose soft pink']
```

New motifs require a drawing routine in [the renderer](dist/polish.js). For the next iteration, gather one accurate photo and salon description per design, finish, shade code, workable lengths, alternative shapes and an explanation of when you recommend it.

## Suggested build order

| Priority | Work | How to evaluate it |
| --- | --- | --- |
| 1 | Improve nail outlines and matching across different fingers, lighting conditions, skin tones, cameras and hand poses. Test with consenting customers. | Count misaligned nails, time spent correcting them, and whether the final manicure matches the preview. |
| 2 | Recommend nail and ring combinations using the approved style library. Give staff an editor for designs, shade codes and advice. Add a conversational model after testing the rules. | Check customer constraints, explain choices, and confirm a nail artist can deliver each look. |
| 3 | Explore realistic rendering from a masked photo. Offer an optional guided capture of multiple angles for a rotatable 3D or live camera try-on. | Compare against real side and front views, especially curve, thickness and free edge. |
| 4 | Add optional accounts, private collections, favorites across devices and appointment card history. | Verify deletion, export, consent and private-by-default sharing before storing photos. |
| 5 | Consider a community where designers publish credited looks that customers can try. | Start with opt-in profiles, permission to reuse designs, moderation, reporting and removal tools. |

## Archive

[AI cost notes and calculator](stylist/archive/budget.md)
