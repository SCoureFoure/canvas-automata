// src/seeds.mjs
// Pure literal data builders for the four engine seeds.
// ES module, no DOM/canvas/randomness. Every function returns a fresh object.

// grid = { w: int, h: int, cells: Array<int> }  row-major, index = y*w + x

function emptyGrid(w, h) {
  return { w, h, cells: new Array(w * h).fill(0) };
}

function idx(w, x, y) {
  return y * w + x;
}

export function lifeSeed() {
  const w = 64, h = 64;
  const grid = emptyGrid(w, h);
  const live = [
    [32, 31], [33, 31],
    [31, 32], [32, 32],
    [32, 33],
  ];
  for (const [x, y] of live) grid.cells[idx(w, x, y)] = 1;
  return { grid, meta: { tick: 0 } };
}

export function antSeed() {
  const w = 96, h = 96;
  const grid = emptyGrid(w, h);
  return { grid, meta: { tick: 0, ant: { x: 48, y: 48, dir: 0 } } };
}

export function sandSeed() {
  const w = 60, h = 40;
  const grid = emptyGrid(w, h);
  const WALL = 1, SAND = 2, WATER = 3;
  for (let x = 10; x <= 30; x++) grid.cells[idx(w, x, 25)] = WALL;
  for (let y = 0; y <= 8; y++) {
    for (let x = 15; x <= 25; x++) grid.cells[idx(w, x, y)] = SAND;
  }
  for (let y = 0; y <= 6; y++) {
    for (let x = 35; x <= 50; x++) grid.cells[idx(w, x, y)] = WATER;
  }
  return { grid, meta: { tick: 0 } };
}

const WIRE = 1, HEAD = 2, TAIL = 3;

// UNDECIDED: "the standard two-pattern wireworld diode" is described only
// qualitatively ("necks down/fans out ... suppressed right-to-left"); the
// contract itself does not test reverse-blocking (only forward crossing via
// the probe), so the exact reverse-suppression behavior of this geometry is
// not independently verified here — only forward propagation is hand-traced
// and asserted by the test.
export const wireworldProbe = { x: 28, y: 20 };

export function wireworldSeed() {
  const w = 40, h = 30;
  const grid = emptyGrid(w, h);
  const set = (x, y, v) => { grid.cells[idx(w, x, y)] = v; };
  const setRangeH = (x0, x1, y, v) => { for (let x = x0; x <= x1; x++) set(x, y, v); };
  const setRangeV = (x, y0, y1, v) => { for (let y = y0; y <= y1; y++) set(x, y, v); };

  // Clock: closed rectangular wire loop (12 wide x 8 tall), x=2..13, y=2..9.
  setRangeH(2, 13, 2, WIRE);   // top edge
  setRangeH(2, 13, 9, WIRE);   // bottom edge
  setRangeV(2, 2, 9, WIRE);    // left edge
  setRangeV(13, 2, 9, WIRE);   // right edge
  // Electron: head ahead of tail, circulating clockwise (rightward along top edge).
  set(6, 2, TAIL);
  set(7, 2, HEAD);

  // Tap off the bottom edge; feeds a branch down and east to the output run.
  setRangeV(8, 10, 20, WIRE);  // vertical branch, x=8, y=10..20 (corner at y=20)
  setRangeH(9, 17, 20, WIRE);  // horizontal run up to the diode

  // Diode: main lane necks down to a 1-cell gap at x=18, bridged by two
  // diagonal wire cells (y=19 and y=21) that re-fan into the output lane.
  set(18, 19, WIRE);
  set(18, 21, WIRE);

  setRangeH(19, 35, 20, WIRE); // output run past the diode (probe at x=28)

  return { grid, meta: { tick: 0 } };
}
