# NH75 · Ghat Run

A web racing game inspired by the Bengaluru–Mangaluru highway. Version 0.4 includes a 3 km time trial and a 500 m Shiradi sprint with separate best times.

## Play

Open `index.html` in a WebGL-capable browser or serve this folder with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/). On mobile, use landscape orientation. For iOS, open a hosted copy in Safari. The Files preview may block scripts.

Choose **Quality** for reflections and dynamic shadows or **Performance** for lighter rendering. Use the on-screen controls or steer with A/D, accelerate with W in manual mode, brake with S and boost with Space. Braking replenishes boost. Press Escape to pause and Enter to start or resume.

## Development

Edit the UI and game logic in `src/`. Run `python3 build.py` to regenerate `index.html` using the Python standard library. The page embeds all assets and runs without network requests. Commit the rebuilt page alongside source changes.

The code loads route geometry, vehicle models, effects, driving physics and game controls in that order. The game stores best times and graphics preferences in browser storage.

## Credits

The project bundles Three.js r160 under the [MIT license](vendor/THREE-LICENSE.txt). The road, terrain and sky use derivatives of [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Forest Ground 04](https://polyhaven.com/a/forest_ground_04), [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) and [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06) from Poly Haven under [CC0](https://polyhaven.com/license).
