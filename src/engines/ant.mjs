export function step(grid, meta) {
  const { w, h, cells } = grid;
  const { tick, ant } = meta;
  const { x, y, dir } = ant;

  // 1. Read cell under ant
  const cellIndex = y * w + x;
  const cellState = cells[cellIndex];

  // Turn based on cell state
  let newDir;
  if (cellState === 0) {
    // White: turn right
    newDir = (dir + 1) % 4;
  } else {
    // Black: turn left
    newDir = (dir + 3) % 4;
  }

  // 2. Flip the cell
  const newCells = cells.slice();
  newCells[cellIndex] = cellState === 0 ? 1 : 0;

  // 3. Move forward in the new direction
  const directions = [
    { dx: 0, dy: -1 },  // 0 = up
    { dx: 1, dy: 0 },   // 1 = right
    { dx: 0, dy: 1 },   // 2 = down
    { dx: -1, dy: 0 }   // 3 = left
  ];

  const { dx, dy } = directions[newDir];
  const newX = (x + dx + w) % w;
  const newY = (y + dy + h) % h;

  return {
    grid: { w, h, cells: newCells },
    meta: {
      tick: tick + 1,
      ant: { x: newX, y: newY, dir: newDir }
    }
  };
}
