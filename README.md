# NH75 · Tour Edition

A single-file, offline WebGL racer inspired by the Bengaluru–Mangaluru highway. Open `index.html` in a modern browser and select an event. The game needs no server, install or network connection. To share a copy, send just the HTML file. On iOS use Safari with a hosted copy if Files preview blocks scripts. Use landscape orientation.

## Impacts and photos

The meter tracks accumulated damage. Mass and impact angle affect speed loss and rotation. Hits can buckle panels, crack glass, darken a tail lamp or throw off a mirror, skirt, plate, spoiler or bumper. At 60% watch for steam and reduced power. At 90% boost cuts out. Pass the green repair pad on the left at 1.65 km below 72 km/h or restart to repair. This is an arcade approximation with forward-only travel, simplified vehicle bounds and cosmetic debris.

Press **P** or tap **Photos** during a run. Use the arrows to browse automatic roadside shots and the latest hard hit, cycle the live camera angle, toggle the caption and save a PNG. Photos remain local and clear when starting a new event or reloading the map. Files are never posted automatically.

## Vehicle garage

Select **Garage** from the main menu. Drag to orbit, use the mouse wheel or + and − to zoom, or choose a fixed view. The arrow keys switch vehicles. Escape or Back returns to the menu. The EV6-inspired fastback is the player car. The compact sedan, crossover, electric SUV, KSRTC-style intercity coach and fuel tanker appear in traffic. The garage scales each vehicle to fit the view. The road uses metre-based dimensions.

All six are original procedural exterior models with tinted glass. Published dimensions helped set the proportions of the [Kia EV6](https://www.kia.com/content/dam/kia2/in/en/content/ev6-manual/topics/chapter9_1.html), [Maruti Suzuki Dzire](https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/dzire/brochures/Dzire_brochure_Vertical.pdf), [Fronx](https://www.nexaexperience.com/content/dam/msil/nexa/in/en/assets/cars/fronx/documents/FRONX-Brochure.pdf) and [Tesla Model Y](https://www.tesla.com/ownersmanual/modely/en_us/GUID-1E76B638-7B12-4D9A-8767-94B7F1E92A0E.html). The coach and five-axle tanker use approximate dimensions. The game generates the signs, plates, lights, wheels and bodywork locally. Distant traffic uses simpler meshes.

## Maps

Choose Ghats, Port or City before starting. Map changes reload the same local HTML file. Each fictional 3 km route has different bends, grades, landmarks, rivals and records.

| Map | Landmarks | 500 m sprint | Tour challenge |
| --- | --- | --- | --- |
| Ghat Run | Hassan roadworks, a lit tunnel and a downhill hairpin | Shiradi | Finish with 20 m of clean drifts. |
| Port Rush | Container yards, cranes, a cargo ship and the cable-stayed crossing | Sea Link | Total at least 500 km/h at five cameras. |
| Neon Mile | Bengaluru at night, elevated roads and a moving metro | Flyover | Beat Dev and avoid arrest. |

## Events

| Event | Goal |
| --- | --- |
| Tour | Win one challenge on each map. A first win unlocks a cosmetic aero wing. Select Stock to fit it. |
| Duel | Beat the local rival through 3 km of moving traffic. Cyan marks the rival on the map. |
| Escape | Lose the final patrol before the exit. Stay at least 55 m ahead for three seconds. A new patrol can enter at 1 and 2 km. |
| Radar | Maximise the sum of the speeds recorded at five cameras, then finish the course. |
| Time Trial | Set your best time on the full highway. |
| Local sprint | Race the map’s 500 m section with a separate record. |

Pass through the open side of striped barricades to gain boost and delay the patrol. A nearby patrol can arrest you after three seconds at low speed. The route is point-to-point with assisted steering. Blue P signs mark four passing bays. Brake before the Shiradi hairpin.

## Driving

| Action | Keyboard |
| --- | --- |
| Accelerate, brake, steer | W, S, A / D or arrow keys |
| Boost | Space |
| Drift | Hold Shift while steering above 32 km/h. Release after 6 clean metres to bank boost. |
| Focus | Hold F for slow motion |
| Look behind | Hold R |
| Start, pause | Enter, Escape |

Touch controls appear on mobile. Manual gas is the default. Press and hold gas as the countdown turns orange for a faster launch. Boost recharges under braking, in the slipstream of a vehicle and on close passes. Focus recharges above 76 km/h.

Click the paint name to cycle through five finishes. Switch between clear weather and Monsoon to change rain, visibility, spray and lighting. Weather leaves tyre grip unchanged. Quality adds local reflections, wet-road reflections, glow, colour grading and peripheral speed blur. Balanced keeps dynamic shadows. Performance is the lightest option. Browser storage keeps Tour wins, controls, graphics, weather, paint and event records when available. Version 0.7 records are left intact and scored separately.

## Development

Edit the scripts and UI in `src/`. Run `python3 build.py` with the Python standard library and commit the regenerated `index.html` alongside source changes. All assets and source code are embedded. The finished file is about 4 MB.

For optional regression tests, install Playwright Core in a development environment with Chrome and run `node tests/browser.cjs`. The test uses offline contexts and controlled simulation steps, including a touch viewport. Set `NH75_SHOTS` to an existing directory to save screenshots. No test dependencies ship with the game.

See [the fifteen iterations](ITERATIONS.md) for comparison notes, checks and limitations.

## Credits

The project bundles Three.js r160 under the [MIT license](vendor/THREE-LICENSE.txt). The road, terrain and sky use derivatives of [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Forest Ground 04](https://polyhaven.com/a/forest_ground_04), [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) and [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06) from Poly Haven under [CC0](https://polyhaven.com/license).

The mountain profiles use compressed, stylised samples of [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via AWS, Terrarium 9/363/237, accessed 2026-12-12. See [terrain source credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The road layout is fictional. The bilingual signs use rasterised lettering from Noto Sans Kannada and Liberation Sans.

The 1.98–2.52 km stretch uses mobile versions of five Poly Haven [CC0 assets](https://polyhaven.com/license). [Island Tree 01](https://polyhaven.com/a/island_tree_01) supplies the trunk, canopy distribution and leaf texture. [Rock Face 02](https://polyhaven.com/a/rock_face_02) and [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01) form the cut slope. [Fern 02](https://polyhaven.com/a/fern_02) and [Grass Medium 01](https://polyhaven.com/a/grass_medium_01) cover the verge. Blender simplified the rocks and trunk. The game reuses the six meshes in assets/shiradi.bin in 30 m sections and reduces their draw distance in Performance mode.
