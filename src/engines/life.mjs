export function step(grid, meta) {
  const { w, h, cells } = grid;
  const newCells = new Array(cells.length);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const isAlive = cells[idx] === 1;

      // Count live Moore neighbors with toroidal wrap
      let liveNeighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = (x + dx + w) % w;
          const ny = (y + dy + h) % h;
          const nidx = ny * w + nx;
          if (cells[nidx] === 1) liveNeighbors++;
        }
      }

      // B3/S23: dead cell with 3 neighbors becomes alive,
      // live cell with 2-3 neighbors survives, else dead
      if (isAlive) {
        newCells[idx] = (liveNeighbors === 2 || liveNeighbors === 3) ? 1 : 0;
      } else {
        newCells[idx] = liveNeighbors === 3 ? 1 : 0;
      }
    }
  }

  return {
    grid: { w, h, cells: newCells },
    meta: { ...meta, tick: (meta.tick ?? 0) + 1 }
  };
}
