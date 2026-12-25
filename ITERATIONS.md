# NH75 · Ten browser iterations

Reference: [Most Wanted (2005) game manual](https://www.videogamemanual.com/xbox360/Need%20for%20Speed-%20Most%20Wanted%20%282005%29.pdf). Comparisons use the documented mechanics and the preceding playable build. Checks use the embedded game in Chrome, including controlled simulation steps. The setting, artwork and code stay specific to NH75.

### 1. Stage events and reward a timed launch

The original trial started immediately. For a more deliberate race start, the event selector now leads into a three-count grid with a timed accelerator bonus. Verified the short grid stays at 2,000 m with the clock stopped and a late press earns the launch.

### 2. Race a live rival through highway traffic

The new start still led into a solo run. Duel adds a visible opposing car, traffic-aware lane selection, contact, a live gap and a win condition like a head-to-head sprint. Tara completed the moving-traffic simulation in 97.74 s with the player stationary. A frozen traffic test exposed a limitation of the lane planner in a permanent jam.

### 3. Add slides, drafting and close-call boost

Duel rewarded straight acceleration more than precise driving. Added a steering-assisted handbrake slide and two ways to recover boost through risk. Verified a slipstream charge, one contact-free oncoming pass and sustained yaw under Shift plus steering.

### 4. Score five speed cameras and mark the finish

Duel still made finishing first the only objective besides time. Radar borrows the speed-trap scoring idea, with five roadside gantries, individual readings and a separate best sum. Verified two updates at each camera produced exactly five readings and persisted 540 km/h at a steady 108 km/h.

### 5. Run from a patrol with heat and cooldown

Radar had no consequence for slowing down. Escape introduces a pursuing cruiser, proximity siren, escalating speed, a recoverable arrest meter and a three-second cooldown beyond 54 m. Verified that waiting led to arrest and a sustained clear-road run escaped. It was too easy to clear the entire chase early.

### 6. Bring patrols back and break through roadblocks

The first pursuit could end on the opening straight. A new patrol can now enter at each kilometre, with escalating heat and three signposted roadblocks. Verified the first clean gap scored just once, the second patrol entered at heat two, and a panel strike reduced speed and counted as contact.

### 7. Slow down tight manoeuvres with Focus

Approaching a barrier in traffic left little time to steer. Focus offers a rechargeable slow-motion window like the reference’s precision-driving aid. Verified one second consumed 32 charge and advanced both race and pursuit by 0.43 s. Exhaustion locks the effect until release.

### 8. Reflect the scene in metallic paint and glass

Compared the menu and 110 m chase view to the glossy car presentation in Most Wanted. The EV looked uniformly grey and had little surface definition. Added live local reflections on Quality, five saved finishes, fitted panel gaps, a rear diffuser, rim and brake details, plus brighter light housings. Re-rendered after correcting seam clipping and checked the paint switch and shaders in Chrome.

### 9. Rebuild verges and road lighting for sunset and monsoon

Compared matching Kunigal, Hassan and Shiradi frames. Empty verges and uniformly dry surfaces lacked the depth and highlights of a cinematic highway race. Added layered cover, road studs, tyre wear, dimensional cones and piers, longer shadows, plus optional rain, mist, spray and wet reflections. Verified wet and dry Quality renders and removed flat grey roadwork strips. Weather is visual and audible so the time trials stay comparable.
