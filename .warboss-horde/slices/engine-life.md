# Slice: engine-life

Project root: `C:\Users\SCora\Documents\Repositories\canvas-automata`
Create exactly two files: `src/engines/life.mjs` and `test/life.test.mjs`. Touch nothing else.

## Shared seam (must match exactly)

```js
// grid = { w: int, h: int, cells: Array<int> }  row-major, index = y*w + x
// step(grid, meta) -> { grid, meta }            PURE: never mutate inputs; return new objects/arrays
```

## src/engines/life.mjs

ES module, zero imports, no DOM/canvas/randomness.

```js
export function step(grid, meta) { ... }
```

- Cell states: 0 = dead, 1 = alive.
- Rule B3/S23: a dead cell with exactly 3 live Moore neighbors becomes alive; a live cell with 2 or 3 live neighbors survives; everything else is dead.
- Neighborhood: 8 Moore neighbors with **toroidal wrap on both axes** (neighbor coords are `(x+dx+w)%w`, `(y+dy+h)%h`).
- meta: return `{ ...meta, tick: (meta.tick ?? 0) + 1 }`.

## test/life.test.mjs

Use `node:test` (`import { test } from 'node:test'`) and `node:assert/strict` with `deepStrictEqual` on `cells` arrays. Write a small local helper that builds `cells` from row strings (`.` = 0, `#` = 1). Cases (all frozen — assert exactly):

1. **Blinker (5x5, one step).** Input rows:
   ```
   .....
   ..#..
   ..#..
   ..#..
   .....
   ```
   → expected rows:
   ```
   .....
   .....
   .###.
   .....
   .....
   ```
2. **Wrap discriminator (3x3).** Input rows `###`, `...`, `...`.
   After 1 step: all 9 cells alive (`###`,`###`,`###`).
   After a 2nd step (feed the result back in): all 9 cells dead.
   (A non-wrapping implementation fails the first assertion — do not "fix" the expected values; they are correct for a torus.)
3. **Block still life (4x4).** Rows `....`, `.##.`, `.##.`, `....` → identical after 1 step.
4. **Purity.** After calling `step`, the input `cells` array is unchanged (deep-compare against a saved copy), and output `cells` is not the same array reference as input.
5. **Tick.** `step(grid, {tick: 0}).meta.tick === 1`.

Do not add other files, dependencies, or a package.json. Do not run anything.
