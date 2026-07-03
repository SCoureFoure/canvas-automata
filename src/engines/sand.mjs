// grid = { w: int, h: int, cells: Array<int> }  row-major, index = y*w + x
// step(grid, meta) -> { grid, meta }            PURE: never mutate inputs; return new objects/arrays

export const EMPTY = 0, WALL = 1, SAND = 2, WATER = 3;

export function step(grid, meta) {
  const { w, h, cells } = grid;
  const next = cells.slice();
  const moved = new Array(w * h).fill(false);
  const even = meta.tick % 2 === 0;

  const inBounds = (x, y) => x >= 0 && x < w && y >= 0 && y < h;

  for (let y = h - 1; y >= 0; y--) {
    for (let i = 0; i < w; i++) {
      const x = even ? i : w - 1 - i;
      const idx = y * w + x;
      const c = next[idx];
      if (moved[idx] || c === EMPTY || c === WALL) continue;

      const targets = [];
      targets.push([x, y + 1]);
      if (even) {
        targets.push([x - 1, y + 1], [x + 1, y + 1]);
      } else {
        targets.push([x + 1, y + 1], [x - 1, y + 1]);
      }
      if (c === WATER) {
        if (even) {
          targets.push([x - 1, y], [x + 1, y]);
        } else {
          targets.push([x + 1, y], [x - 1, y]);
        }
      }

      for (const [tx, ty] of targets) {
        if (!inBounds(tx, ty)) continue;
        const tidx = ty * w + tx;
        if (next[tidx] === EMPTY) {
          next[tidx] = c;
          next[idx] = EMPTY;
          moved[tidx] = true;
          break;
        }
      }
    }
  }

  return { grid: { w, h, cells: next }, meta: { ...meta, tick: meta.tick + 1 } };
}
