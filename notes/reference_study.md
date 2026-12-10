# Reference study: 6 Roblox story shorts (Dec 2026)

Videos: Don't Get Chased By The Horse, GiantHand, Midnight Radio Tower, Scarecrow, The Ocean Pulls Back, TitanPitch.
Measured with OpenCV (feature tracking) + ffmpeg; compared with our `bus_v3.mp4`.

| | refs (range) | bus_v3 |
|---|---|---|
| frame rate | 30-60 fps (3 of 6 at 60) | 30 |
| camera speed, moving shots | 25-59 % of frame width / s | 3 % |
| zoom / push speed | 15-27 % / s | 1.2 % |
| picture change per 0.1 s | 8.6-22 | 0.7 |
| brightness (luma 0-255) | 70-127 | 40 |
| sharpness (Laplacian, 180 px) | 1870-3960 | 281 |
| cuts per minute | 6-21 | 24 |
| loudness | -14 to -10 LUFS | -14 |
| push-in share of shots | 41-60 % | 17 % |

## How the camera moves
1. **The camera almost never stops.** Every shot is a flight: a drone/FPV move through the set.
2. **Shots are joined by the move itself, not by a cut.** Example (GiantHand 0:00-0:03):
   low close shot on the houses -> fast swoop up and back (0.4 s, motion blur) -> settles slowly on the wide hand.
   Horse 0:08-0:11: ground-level track of the running kid -> whip up to bird's-eye in 0.5 s -> slow top-down drift.
3. **Speed curve:** fast in the middle, long slow settle at the end (ease-out). The fast part is short (0.3-0.6 s).
4. **Motion blur** on the fast frames hides the jump and makes it feel smooth.
5. **Banking / roll:** the camera tilts (dutch angle) while it turns, like a drone.
6. **Big scale contrast:** a tiny character against a giant thing (hand, boot, eye, tower, crowd).
7. **Extreme angles:** worm's-eye, straight-down top view, very close texture shots (eye, wool, straw).
8. **Low camera:** often at knee or ground height, close to the floor, while tracking the walker.

## Look
- Bright, readable even at night (luma 70+): moonlit blue + warm lamps, never near-black.
- Sharp textures, crisp edges; fog only in the distance.
- One word of caption at a time, bold, center of the screen, timed to the voice.

## What to change in our engine
- Camera paths: spline flights with ease-out, 25-50 %W/s in the fast part, roll on turns.
- Transitions: swoop from shot A into shot B (continuous) instead of hard cuts where the places are connected.
- Motion blur: average 4-8 sub-frames per frame on fast moves.
- 60 fps output.
- Brighter grade (target luma ~75), less fog on the subject, sharper textures.
- One-word center captions.

## APPROVED by the user (2026-12-10): `bus-town/renders/fly_example_v1.mp4` ("this is what im talking about!")
Use this as the camera standard from now on:
- One continuous drone flight per scene (`CAMPATH` in the story's takes.ts: world keys every 0.6-1.3 s, time-scaled Catmull-Rom).
- Fast swoops 0.4-0.8 s between beats, roll 4-12 deg on turns, low ground-level leading track in front of moving subjects.
- Render the `Hi` composition (120 fps), blend `tmix=frames=2,fps=60` = motion blur. 60 fps output.
- One-word captions (Poppins 600, 76 px, y 0.64), drifting particles in the air, a soft fill light that travels with the camera.
- Push-ins are fine in this style.
- Still to do: brighter (luma 41 -> 70+), big snappy character poses.
