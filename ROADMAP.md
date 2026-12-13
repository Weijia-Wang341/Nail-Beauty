# Nail Muse | Pilot notes

**First question for customers**  
Can you tell which shape and color you prefer on your own hand, and would you bring the preview to a nail appointment?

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
| 2 | Give salon staff an editor for designs, shade codes, photos and professional advice. Add a conversational model that retrieves this material and produces editable design choices. | Test requests that include several preferences, exclusions and reference pictures. Check the salon can deliver each recommendation. |
| 3 | Explore realistic rendering from a masked photo. Offer an optional guided capture of multiple angles for a rotatable 3D or live camera try-on. | Compare against real side and front views, especially curve, thickness and free edge. |
| 4 | Add optional accounts, private collections, favorites across devices and exportable appointment cards. | Verify deletion, export, consent and private-by-default sharing before storing photos. |
| 5 | Consider a community where designers publish credited looks that customers can try. | Start with opt-in profiles, permission to reuse designs, moderation, reporting and removal tools. |

