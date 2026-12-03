# Lights Out — production plan v1
Style: Roblox "In this town…" · Reference channel: **R6Rants** (dark night + one danger colour, 85–135 shots, avg shot 1.1–1.6 s, mostly static + small push-ins, captions 2–5 words thin white)
Length: ~2:10 · Video id: `05_lights_out` (started from `03_roblox_10s`)

## Colour language
- Night blue / near-black everywhere after nine.
- **Danger = warm orange** (the Lantern Man's lantern) — the ONE danger colour.
- **Safe = soft green-yellow** (the glow duck). Only these two things glow after nine.

## Cast
| Role | Kit character | Work |
|---|---|---|
| Sam (narrator, 12) | `kid` (purple hoodie) | reuse |
| Mia (little sister, 6) | new, from `leo` spec: girl, pajamas, pigtails | **new (small)** |
| Mom | `mom` | reuse |
| Dad | `dad` | reuse |
| Grandpa | `ollie` | reuse |
| Mr. Peterson | new, from `dad` spec: bald, bathrobe | **new (small)** |
| School kids | `sam`, `nina`, `maya` | reuse |
| The 43 missing kids (Tommy, Lopez twins…) | recoloured kid specs, pajamas | **new (recolours)** |
| The hands | giant soft shadow hands, rigged fingers | **new (medium)** |
| The Lantern Man | new, from `icecream` spec: very tall, faceless, long dark coat, hat, orange lantern | **new (medium)** |
| Dog | small blocky Roblox dog + glow collar | **new (small)** |

## Sets
| Set | Status |
|---|---|
| Street (400 m, houses, lamps, cars), night / lamps off | reuse `<Suburb night lampsOff />` |
| Full house: kid bedroom, kitchen, living room | reuse `<House />` |
| Candy shop window: glow sticks instead of lollipops | **new (small)** |
| Mr. Peterson's porch with 40 bulbs | reuse house + **new prop** |
| Town clock + "LIGHTS OUT 9:00" sign | **new prop** (on the church tower) |
| School front (Duck Boy line) | **new (small set)** |
| Under the bed: endless dark space | **new (key set — the twist)** |
| Props: glow duck, MISSING poster, fridge note "IN BED BY 9", flashlight, phone, lanterns, slipper, glass of water | **new (small)** |

## Light (per scene)
| Scene | Light |
|---|---|
| Hook, 8:59 street, Mia in kitchen | `rbxnight` / `rbxkitchen` |
| Kids running home (sunset) | **new `rbxdusk`** |
| School, sunrise ending | `rbxday` (sunrise warm tint) |
| After nine (street + rooms) | **new `rbxdark`**: moon only, very dim blue, faces barely lit |
| Under the bed | **new `rbxvoid`**: black + the duck as the only light (green-yellow point light) |
| Lantern Man | `rbxdark` + orange moving point light |
Faces: key 45° off camera, a little above + back light, following the subject (FaceKey). In the dark the duck/lantern IS the key light.

## Shot list (R6Rants pace: ~85 shots; ★ = close-up / push-in on rule, price, twist)
| Lines | Shots |
|---|---|
| 1 rule ★ | ECU clock hands hit 9 + sign (frame 0) → WS street lamps dying one by one toward camera → houses going dark |
| 2 hands ★ | push-in on dark bedroom window → MS hands sliding out from under the bed |
| 3 price ★ | CU sneaker dragged under → CU MISSING poster flapping |
| 4–9 world | WS kids sprinting at dusk · MS candy shop window full of glow sticks · CU dog collar · WS Peterson porch → 3 CUs bulbs popping on each "pop" → CU his face · 3 CUs battery / bulb / candle eaten |
| 10 only rule ★ | push-in fridge note "IN BED BY 9" |
| 11–13 hero | MS Sam in bed with duck (embarrassed) → ECU duck glowing → school front, kids laughing, one quacks |
| 14 planted line | MS Grandpa, slow push-in, eyes to window |
| 15–17 inciting | Mia tiptoes (kid eye level) · CU clock 8:59→9 · "Dong" ×3 = 3 hard cuts · "Click" = cut to black |
| music beat | hands rise, Mia taken (low angle, kid eye level) → CU slipper left behind |
| 18–21 crisis | Dad flashlight flicker/dead · Mom phone dies · neighbours' lanterns snuff · WS black town |
| 22 | slow push-in on the glow under Sam's door |
| 23–24 | under-bed low angle, Sam slides in · reveal: endless space |
| 25–26 twist ★ | CU Mia safe in a hand → slow pull-back (SensBlox-style) reveals 43 kids, each held |
| 27–28 | CU hand tucking a blanket · hand "shhh" + points up |
| music beat + 29 ★ | through the window: Lantern Man walks past, stops, lantern swings toward us (kid eye level, monster looks big) |
| 30–33 | kids safe · hand curls round Mia · kids lost in the black · push-in duck glowing brighter |
| 34 | sunrise: line of kids coming out, parents running, hugs |
| 35–36 callback ★ | every window with a duck → clock strikes nine, lights out, far lantern sways and turns away |

## Build steps
1. Set up the code (`npm install`), copy `03_roblox_10s` → `05_lights_out`.
2. **First 10 s** (lines 1–3): clock + sign, lights dying down the street, the hands v1, MISSING poster, `rbxdark`. This tests the hardest new things first: the dark light and the hands.
3. Voice: your voice or AI → voice trick (pitch ×1.36, speed ×1.25) → Whisper → captions + lip sync (placeholder timings until then).
4. New assets: duck, Mia, Mr. Peterson, dog, missing kids, Lantern Man, under-bed void, school front, props; `rbxdusk`, `rbxvoid`.
5. Director agent writes the full ~85-shot `takes.ts`; build v1; gates pass; you render on your computer; I watch the whole video (contact sheets every 0.5 s).
6. v2 → v6: measure vs R6Rants frames, judge agent, fix the biggest difference each round, keep every version.

## Time estimate
- First 10 s: one working session (~2–3 h of my work) + one render on your computer (~1 min).
- Version 1 (full 2:10): ~2–3 sessions — most of it is new work (hands, Lantern Man, under-bed void).
- Each round v2–v6: ~1–2 h.
