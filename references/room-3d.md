# The 3D room

Use 3D when the thing lives in a place (tables, machines, rooms, shelves) and tapping it in that place is the point. A spinning logo or floating shapes are not worth 1 MB. The flat plan is a complete demo by itself: take the `try { … will-3d … }` part out of the inline script in `<head>`, drop the three `data-` paths on `.room`, and delete `site-3d.js`, `models/` and `vendor/three/`. `site.js` then leaves the plan as it is.

## How it works

The flat plan's buttons are the source of truth. `site-3d.js` reads each button's place, size, shape, chairs and state, builds the scene from it, and then moves the same buttons above the tables as labels. So tapping, the keyboard, screen readers and the counts work the same with or without 3D, and nothing is written twice.

- `createRoom(root, buttons, tap, lowQuality, onLost)` returns `show(button)`, `dusk(0..1)`, `reveal()` and `leave()`.
- `data-module`, `data-three` and `data-models` on `.room` say where the files are. `import()` resolves from the *script* that calls it, so relative paths there start from `js/`; the models load relative to the *page*. Absolute paths avoid the question.
- `vendor/three/three.js` is one bundle that also exports `GLTFLoader`. With a bundler, import both from the `three` package instead.
- Modules do not load from `file://`. Use a local server.

## Loading, in order

1. A small inline script in `<head>` adds `will-3d` before the first paint if WebGL 2 works and neither reduced motion nor data saving is on.
2. The files are fetched when the page is quiet or the room is within 400px.
3. 24 frames are drawn unseen to measure speed. Too slow: the flat plan. A little slow: fewer pixels.
4. `reveal()` swaps it in. If that takes over 1.5 seconds in view, the flat plan is offered meanwhile and keeps working.
5. If the device takes the drawing away, the flat plan returns and one lighter attempt follows.

Keep all five. Each one answers a real failure on a real device.

## Changing the scene

- `COLOURS` must be the state colours, a little brighter, because they light the floor.
- `floor.glb` holds named models: `TopRound`, `TopSquare`, `Pedestal`, `Leg`, `Chair`, `Guest`, `Meal`, `Bill`, `BarCounter`, `Kitchen`, `Plant`. For another trade, make new low-poly models in Blender with the same idea (one file, named parts, under about 500 KB), or build them from boxes and cylinders in code. Do not leave restaurant models in a laundry.
- `show(table, state)` decides what stands on each unit in each state and what flies where. Rewrite this function first: it is the story.
- Movements: `spring` for arriving, `glide` for travelling in an arc, `settle` for dropping.

## Cost

Shadows are redrawn only while something moves, drawing stops off screen, pixel ratio is at most 2 (1.75 on phones), and materials are shared. Vertical swipes scroll the page (`touch-action: pan-y`); only sideways drags turn the room.
