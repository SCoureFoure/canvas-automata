# Slice: engine-wireworld

Project root: `C:\Users\SCora\Documents\Repositories\canvas-automata`
Create exactly two files: `src/engines/wireworld.mjs` and `test/wireworld.test.mjs`. Touch nothing else.

## Shared seam (must match exactly)

```js
// grid = { w: int, h: int, cells: Array<int> }  row-major, index = y*w + x
// step(grid, meta) -> { grid, meta }            PURE: never mutate inputs; return new objects/arrays
```

## src/engines/wireworld.mjs

ES module, zero imports, no DOM/canvas/randomness.

```js
export const EMPTY = 0, WIRE = 1, HEAD = 2, TAIL = 3;
export function step(grid, meta) { ... }
```

Transition (computed simultaneously for all cells from the input generation):
- EMPTY → EMPTY
- HEAD → TAIL
- TAIL → WIRE
- WIRE → HEAD **iff exactly 1 or 2** of its 8 Moore neighbors are HEAD in the input generation; otherwise stays WIRE.
- Grid is **bounded — no wrap**. Out-of-bounds neighbors count as EMPTY.
- meta: return `{ ...meta, tick: (meta.tick ?? 0) + 1 }`.

## test/wireworld.test.mjs

`node:test` + `node:assert/strict`, `deepStrictEqual` on `cells`. Cases (frozen):

1. **Signal travels (1x5).** cells `[2,1,1,1,1]` → after 1 step `[3,2,1,1,1]` → after another step `[1,3,2,1,1]`.
2. **Three-head suppression (3x3).** Input rows (cells by value):
   ```
   2 2 2
   0 1 0
   0 0 0
   ```
   → after 1 step:
   ```
   3 3 3
   0 1 0
   0 0 0
   ```
   The center-bottom wire has 3 HEAD neighbors, so it must stay WIRE. (An "any head neighbor" reading fails here — the expected values are correct.)
3. **Electron dies at wire end (1x6).** cells `[2,1,1,1,1,1]`; step 6 times; expected final cells exactly `[1,1,1,1,1,3]`, and HEAD count is 0.
4. **Purity.** Input `cells` unchanged after `step`; output `cells` is a different array reference.
5. **Tick.** `step(grid, {tick: 4}).meta.tick === 5`.

Do not add other files, dependencies, or a package.json. Do not run anything.
