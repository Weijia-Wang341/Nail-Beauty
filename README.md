# Nail-Beauty

Nail Muse is a browser-based manicure studio. Try a sample hand or place polish on your own photo, customize the nails individually and compare finishes on a rotatable 3D sample.

Serve the static site with `python3 -m http.server 5183 --bind 127.0.0.1 --directory dist` and open [the studio](http://127.0.0.1:5183/). Run `node test.mjs` with Node 24 for the catalog, design history, color and geometry tests.

See the [roadmap](ROADMAP.md), [photo labeling and evaluation guide](stylist/lighting.md) and [asset credits](ASSETS.md). Keep customer photos and filled labels out of the repository. No training or inference service receives uploads from the studio.
