# NH75 · Ghat Run

A web racing game inspired by the Bengaluru–Mangaluru highway. Version 0.7 includes a 3 km time trial and a 500 m Shiradi sprint with separate best times.

## Share

Send just `index.html` as a document. You can rename it to `NH75-v0.7.html`. The recipient needs to open the downloaded file in a JavaScript and WebGL capable browser. The game runs offline.

## Play

Open `index.html` in a WebGL-capable browser or serve this folder with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/). On mobile, use landscape orientation. For iOS, open a hosted copy in Safari. The Files preview may block scripts.

Choose **Quality** for puddle reflections and dynamic shadows, **Balanced** for shadows alone or **Performance** for lighter rendering. Use the on-screen controls or steer with A/D, accelerate with W in manual mode, brake with S and boost with Space. Braking replenishes boost. Press Escape to pause and Enter to start or resume.

Manual throttle is the default. Hold GAS or W to accelerate. Blue P signs mark left-side lay-bys at 170–400 m, 1060–1310 m, 1600–1850 m and 2710–2950 m. Each adds 4.2 m of usable pavement with tapered ends. The first tanker starts 154 m ahead. Tankers measure 14.4 m and cruise at 36 km/h on level roads. Collision response accounts for relative speed, contact direction and vehicle class. The game tracks v0.7 records separately.

## Development

Edit the UI and game logic in `src/`. Run `python3 build.py` to regenerate `index.html` using the Python standard library. The page embeds all assets and runs without network requests. Commit the rebuilt page alongside source changes.

The code loads route geometry, vehicle models, effects, roadside scenery, driving physics and game controls in that order. The game stores best times and graphics preferences in browser storage.

## Credits

The project bundles Three.js r160 under the [MIT license](vendor/THREE-LICENSE.txt). The road, terrain and sky use derivatives of [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Forest Ground 04](https://polyhaven.com/a/forest_ground_04), [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) and [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06) from Poly Haven under [CC0](https://polyhaven.com/license).

The mountain profiles use compressed, stylised samples of [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via AWS, Terrarium 9/363/237, accessed 2026-12-12. See [terrain source credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The road layout is fictional. The bilingual signs use rasterised lettering from Noto Sans Kannada and Liberation Sans.

The 1.98–2.52 km stretch uses mobile versions of five Poly Haven [CC0 assets](https://polyhaven.com/license). [Island Tree 01](https://polyhaven.com/a/island_tree_01) supplies the trunk, canopy distribution and leaf texture. [Rock Face 02](https://polyhaven.com/a/rock_face_02) and [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01) form the cut slope. [Fern 02](https://polyhaven.com/a/fern_02) and [Grass Medium 01](https://polyhaven.com/a/grass_medium_01) cover the verge. Blender simplified the rocks and trunk. The game reuses the six meshes in assets/shiradi.bin in 30 m sections and reduces their draw distance in Performance mode.
