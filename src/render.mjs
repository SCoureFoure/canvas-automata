export function draw(ctx, grid, palette, cellSize) {
  const { w, h, cells } = grid;

  ctx.fillStyle = palette[0];
  ctx.fillRect(0, 0, w * cellSize, h * cellSize);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = cells[y * w + x];
      if (v !== 0) {
        ctx.fillStyle = palette[v];
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }
  }
}
