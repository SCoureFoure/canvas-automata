# Slice: engine-sand

Project root: `C:\Users\SCora\Documents\Repositories\canvas-automata`
Create exactly two files: `src/engines/sand.mjs` and `test/sand.test.mjs`. Touch nothing else.

## Shared seam (must match exactly)

```js
// grid = { w: int, h: int, cells: Array<int> }  row-major, index = y*w + x
// step(grid, meta) -> { grid, meta }            PURE: never mutate inputs; return new objects/arrays
```

## src/engines/sand.mjs

ES module, zero imports, no DOM/canvas/randomness.

```js
export const EMPTY = 0, WALL = 1, SAND = 2, WATER = 3;
export function step(grid, meta) { ... }
```

Deterministic falling-sand tick. `meta = { tick }` (starts at 0); return `{ ...meta, tick: meta.tick + 1 }`. Let `even = meta.tick % 2 === 0`.

**Exact algorithm (implement precisely this — the sweep order and the moved-flag are load-bearing):**

1. `next = grid.cells.slice()`; `moved = new Array(w*h).fill(false)`.
2. Sweep rows **bottom to top**: `y` from `h-1` down to `0`. Within a row, sweep `x` from `0` to `w-1` when `even`, else from `w-1` down to `0`.
3. At each cell read `c = next[y*w + x]`. Skip if `moved[y*w+x]` is true or `c` is EMPTY or WALL.
4. Candidate targets, in order (first wins):
   - SAND: `(x, y+1)`; then if `even` `(x-1, y+1)`, `(x+1, y+1)` else `(x+1, y+1)`, `(x-1, y+1)`.
   - WATER: `(x, y+1)`; then the same parity-ordered down-diagonals as sand; then lateral: if `even` `(x-1, y)`, `(x+1, y)` else `(x+1, y)`, `(x-1, y)`.
5. A target is valid iff it is in bounds AND `next[target] === EMPTY`. (Out of bounds = blocked; grid edges act as walls. Sand does NOT displace water.)
6. On the first valid target: `next[target] = c; next[y*w+x] = EMPTY; moved[target] = true`. If none: cell stays (do not mark moved).
7. Return new grid `{w, h, cells: next}`.

## test/sand.test.mjs

`node:test` + `node:assert/strict`, `deepStrictEqual` on `cells`. Grids below written as rows of values, row 0 first. Cases (frozen):

1. **Straight fall (3x3).** `[0,2,0 / 0,0,0 / 0,0,0]`, tick 0 → `[0,0,0 / 0,2,0 / 0,0,0]`; step again → `[0,0,0 / 0,0,0 / 0,2,0]`; step again → unchanged (bottom).
2. **Parity tie-break (3x2).** Input `[0,2,0 / 0,1,0]`.
   - With `meta = {tick: 0}` (even): sand goes down-LEFT → `[0,0,0 / 2,1,0]`.
   - Same input with `meta = {tick: 1}` (odd): sand goes down-RIGHT → `[0,0,0 / 0,1,2]`.
   (A fixed left-first implementation fails the odd case.)
3. **Water lateral parity (3x1).** Input `[0,3,0]`. tick 0 → `[3,0,0]`; same input tick 1 → `[0,0,3]`.
4. **Single move per tick (3x1).** Input `[3,0,0]`, tick 0: down and diagonals out of bounds; lateral even order tries `(x-1)` (out of bounds) then `(x+1)` → water ends at index 1: expected exactly `[0,3,0]`, NOT `[0,0,3]`. (An implementation without the moved-flag lets the water teleport across the row and fails this.)
5. **Water prefers down over lateral (2x2).** Input `[3,0 / 0,0]`, tick 0 → `[0,0 / 3,0]`.
6. **Wall blocks (3x2).** Input `[0,2,0 / 1,1,1]`, tick 0 → unchanged (down and both diagonals blocked by wall).
7. **Purity.** Input `cells` unchanged after `step`; output `cells` is a different array reference. Tick increments.

Do not add other files, dependencies, or a package.json. Do not run anything.
