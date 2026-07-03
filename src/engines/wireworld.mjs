export const EMPTY = 0, WIRE = 1, HEAD = 2, TAIL = 3;

export function step(grid, meta) {
  const { w, h, cells } = grid;
  const newCells = new Array(cells.length);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const current = cells[idx];

      let headCount = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
            if (cells[ny * w + nx] === HEAD) {
              headCount++;
            }
          }
        }
      }

      let next;
      if (current === EMPTY) {
        next = EMPTY;
      } else if (current === HEAD) {
        next = TAIL;
      } else if (current === TAIL) {
        next = WIRE;
      } else if (current === WIRE) {
        next = (headCount === 1 || headCount === 2) ? HEAD : WIRE;
      }

      newCells[idx] = next;
    }
  }

  return {
    grid: { w, h, cells: newCells },
    meta: { ...meta, tick: (meta.tick ?? 0) + 1 }
  };
}
