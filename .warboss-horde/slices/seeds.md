# Slice: seeds

Project root: `C:\Users\SCora\Documents\Repositories\canvas-automata`
Create exactly two files: `src/seeds.mjs` and `test/seeds.test.mjs`. Touch nothing else.
The four engine modules exist at `src/engines/{life,wireworld,ant,sand}.mjs` — each exports a pure `step(grid, meta) -> {grid, meta}`. You may Read them.

## Shared seam

```js
// grid = { w: int, h: int, cells: Array<int> }  row-major, index = y*w + x
```

## src/seeds.mjs

ES module, no DOM/canvas/randomness — pure literal data builders. Each function returns a **fresh** object every call.

1. `export function lifeSeed()` → `{ grid: {w:64, h:64, cells}, meta: {tick:0} }`. All 0 except an R-pentomino: live cells at exactly `(x=32,y=31), (x=33,y=31), (x=31,y=32), (x=32,y=32), (x=32,y=33)`.

2. `export function antSeed()` → `{ grid: {w:96, h:96, cells all 0}, meta: {tick:0, ant:{x:48, y:48, dir:0}} }`.

3. `export function sandSeed()` → `{ grid: {w:60, h:40, cells}, meta: {tick:0} }`. States: 0 empty, 1 wall, 2 sand, 3 water. Exactly:
   - WALL shelf: `y=25`, `x` in `[10, 30]` inclusive (21 cells).
   - SAND block: `x` in `[15, 25]`, `y` in `[0, 8]` inclusive (11×9 = 99 cells).
   - WATER block: `x` in `[35, 50]`, `y` in `[0, 6]` inclusive (16×7 = 112 cells).
   - Everything else 0.

4. `export function wireworldSeed()` → `{ grid: {w:40, h:30, cells}, meta: {tick:0} }`. States: 0 empty, 1 wire, 2 head, 3 tail. **You design the geometry** (this is the one part you must get functionally right, the test will run it):
   - A **clock**: a closed rectangular loop of wire (1 cell wide) with exactly one electron on it — one HEAD with a TAIL on the loop cell "behind" it — so a signal circulates forever. Make the loop at least 10×6 so the electron doesn't collide with itself.
   - The loop feeds a straight horizontal **output wire** run, connected through a **diode** (the standard two-pattern wireworld diode: the wire necks down/fans out so signals pass left-to-right but are suppressed right-to-left).
   - Wireworld rules the engine implements: HEAD→TAIL, TAIL→WIRE, WIRE→HEAD iff exactly 1 or 2 Moore-neighbor HEADs, bounded grid (no wrap). Design so the circulating signal repeatedly crosses the diode onto the output wire.
   - Also `export const wireworldProbe = {x, y}` — the coordinate of one wire cell on the output run **past the diode**.
   - Tip: build the layout from an array of strings (`.`=empty, `W`=wire, `H`=head, `T`=tail) and convert — much easier to get right than index math. Beware: two parallel wires closer than 2 cells apart interact diagonally; keep separate wire runs ≥2 empty cells apart, including diagonals at corners.

## test/seeds.test.mjs

`node:test` + `node:assert/strict`. Import the seeds and `step` from `../src/engines/wireworld.mjs`. Cases:

1. lifeSeed: dims 64×64; exactly 5 live cells, at exactly the coordinates above.
2. antSeed: dims 96×96; all cells 0; ant `{x:48, y:48, dir:0}`.
3. sandSeed: dims 60×40; counts: exactly 21 wall, 99 sand, 112 water cells; spot-check `(x=10,y=25)===1`, `(x=15,y=0)===2`, `(x=35,y=0)===3`, `(x=0,y=39)===0`.
4. wireworldSeed static: dims 40×30; exactly one HEAD (2) and exactly one TAIL (3) in the initial cells; probe cell is WIRE (1) initially.
5. wireworldSeed dynamic (the real check): starting from the seed, run `step` 200 times. Assert (a) at **every** tick the HEAD count is ≥ 1 (the clock never dies and never explodes to 0), and (b) the probe cell holds value HEAD (2) at **at least 2 distinct ticks** within those 200 (the signal crosses the diode repeatedly). Fresh-call purity: calling `wireworldSeed()` twice yields equal but non-identical cells arrays.

If the dynamic check would fail with your geometry, fix the geometry, not the test — the test encodes the contract.

Do not add other files, dependencies, or a package.json. Do not run anything.
