# NH75 · Fifteen browser iterations

The gameplay reference was the [Most Wanted (2005) game manual](https://www.videogamemanual.com/xbox360/Need%20for%20Speed-%20Most%20Wanted%20%282005%29.pdf). Comparisons use the documented mechanics and the preceding playable build. Checks use the embedded game in Chrome, including controlled simulation steps. The visual reference was [a chase from the 2005 game](https://www.waivio.com/%40pravesh0/record-470-million-police-bounty). These are qualitative comparisons. No executable, artwork, audio or scene from the reference game is bundled.

| Pass | Reference point | What the previous build lacked |
| --- | --- | --- |
| 1 | Countdown and launch | The stopwatch ran before the driver could prepare. |
| 2 | Head-to-head sprint | No visible opponent or position feedback. |
| 3 | Handbrake and boost tactics | Few reasons to follow a slipstream or take a tight line. |
| 4 | Speed-trap event | Only time or finishing order mattered. |
| 5 | Police pursuit | No pressure from behind or arrest timer. |
| 6 | Escalating roadblocks | One early escape removed all subsequent pressure. |
| 7 | Slow-motion precision steering | No time reserve for a last-second manoeuvre. |
| 8 | Showroom-style vehicle detail | Flat paint, weak glass reflections and indistinct wheels. |
| 9 | Highway depth and golden-hour highlights | Repeated vegetation, sparse shoulders and limited weather variation. |
| 10 | Low chase view, peripheral blur and analogue gauges | Large controls obstructed the scene even on keyboard. |

Each map is a point-to-point 3 km route with assisted steering. Patrol and rival decisions use distance along this road. They do not simulate a free-roaming city or full rigid-body vehicle physics. The mobile checks emulate touch in Chrome. Device-specific frame rates and Safari performance still need hardware testing.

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

### 10. Frame the chase and clear the road ahead

The old high camera and mobile overlay obscured the road on desktop. Lowered the camera, added rear view, peripheral motion blur, highlight glow, weather-specific colour grading, skid marks, tyre smoke and patrol light spill. Added an analogue speed dial, moving traffic map and separate touch layout. Tested all five finishes using controlled steps, a clear-road Escape run, arrest, pause, restart, Focus, real-time keyboard input, touch press and release, three graphics tiers and offline startup in Chrome.

## Tour expansion

### 11. Make drifting visible and reward a clean exit

Compared to the reference’s clear response to handbrake inputs, Slide was hard to read. Renamed it Drift, increased yaw and speed loss, and added context-sensitive steering help, a distance counter and a boost payout. Verified the steering hint, visible yaw and a clean six-metre release.

### 12. Race Bengaluru after dark on Neon Mile

The single rural alignment lacked the urban runs of Most Wanted. Built a separate 3 km city alignment, tower facades, district signs, flyovers, road lighting and a 500 m elevated sprint. Verified switching maps offline, the night render and the sprint start at 650 m.

### 13. Cross the Mangaluru harbour on Port Rush

The towers of Neon Mile create a closed corridor. For the open waterfront contrast of an arcade city racer, built a second new alignment with a rising deck, cable stays, container stacks, dock cranes and animated water. Inspected the sunset bridge at 920 m and moved cable ends onto the rail.

### 14. Link the three maps with a Tour and an aero reward

Standalone events gave no reason to master multiple districts. Added three persistent Tour stages, district rivals, a combined police duel in Bengaluru, a drift goal in the Ghats and a camera challenge at the port. Verified a stage win, the cosmetic wing unlock, next-map navigation and saved progress after reload.

### 15. Animate landmarks and verify the full Tour

Compared repeated roadside scenery against the reference’s recognisable districts. Timed metro crossings, moving cargo ships and a lit mountain tunnel give each drive a distinct landmark. Removed foliage intruding through the tunnel after checking the render. Ran all 18 map/event combinations in offline Chrome, plus controlled progression, gear unlock, keyboard, emulated touch, arrest, rear view and graphics checks. Escape completion tests used a clear road to isolate pursuit behaviour.
