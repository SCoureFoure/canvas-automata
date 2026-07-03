# Slice: engine-ant

Project root: `C:\Users\SCora\Documents\Repositories\canvas-automata`
Create exactly two files: `src/engines/ant.mjs` and `test/ant.test.mjs`. Touch nothing else.

## Shared seam (must match exactly)

```js
// grid = { w: int, h: int, cells: Array<int> }  row-major, index = y*w + x
// step(grid, meta) -> { grid, meta }            PURE: never mutate inputs; return new objects/arrays
```

## src/engines/ant.mjs

ES module, zero imports, no DOM/canvas/randomness. Langton's Ant, one ant, toroidal grid.

```js
export function step(grid, meta) { ... }
```

- Cell states: 0 = white, 1 = black.
- meta = `{ tick, ant: { x, y, dir } }`. Direction encoding: `0 = up (y-1)`, `1 = right (x+1)`, `2 = down (y+1)`, `3 = left (x-1)`.
- One step, in this exact order:
  1. Read cell under ant. If 0 (white): turn right → `dir = (dir + 1) % 4`. If 1 (black): turn left → `dir = (dir + 3) % 4`.
  2. Flip that cell (0↔1) in the new cells array.
  3. Move one cell forward in the **new** direction, wrapping: `x = (x + dx + w) % w`, `y = (y + dy + h) % h`.
- Return `{ grid: newGrid, meta: { tick: meta.tick + 1, ant: { x, y, dir } } }` — brand-new ant object; never mutate `meta`.

## test/ant.test.mjs

`node:test` + `node:assert/strict`. Cases (frozen):

1. **5-step trace (5x5 all white).** Start `ant = {x:2, y:2, dir:0}`, `tick:0`. Apply `step` 5 times. Expected: black cells are exactly `(x=3,y=2), (x=3,y=3), (x=2,y=3)` (all other 22 cells are 0 — note `(2,2)` was flipped black then back to white on step 5); ant is exactly `{x:1, y:2, dir:3}`; tick is 5.
2. **Wrap (5x5 all white).** Start `ant = {x:0, y:2, dir:2}`. One step: cell is white → turn right → dir 3 (left), flip `(0,2)` to 1, move to `x = 4`. Expected: ant `{x:4, y:2, dir:3}`, cell `(0,2)` is 1, all others 0.
3. **Highway periodicity (200x200 all white).** Start `ant = {x:100, y:100, dir:0}`, `tick:0`. Run 10000 steps and record `p0 = {x, y, dir}`. Run 104 more steps → `p1`. Run 104 more → `p2` (10208 total). Assert:
   - `p0.dir === p1.dir && p1.dir === p2.dir`
   - `p1.x - p0.x === p2.x - p1.x` and `p1.y - p0.y === p2.y - p1.y`
   - `Math.abs(p1.x - p0.x) === 2` and `Math.abs(p1.y - p0.y) === 2`
   (By step 10000 the ant is on its highway, which repeats with period 104 and net displacement (±2, ±2). The grid is large enough that no wrap occurs. These assertions are correct — if they fail, the rule implementation is wrong.)
4. **Purity.** Input `cells` and input `meta.ant` unchanged after `step`; output `cells` is a different array reference.

Loop 10208 steps is fine performance-wise; just reassign `({grid, meta} = step(grid, meta))`.

Do not add other files, dependencies, or a package.json. Do not run anything.
