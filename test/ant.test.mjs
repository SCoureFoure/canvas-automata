import test from 'node:test';
import assert from 'node:assert/strict';
import { step } from '../src/engines/ant.mjs';

test('5-step trace (5x5 all white)', () => {
  const w = 5, h = 5;
  let grid = { w, h, cells: Array(25).fill(0) };
  let meta = { tick: 0, ant: { x: 2, y: 2, dir: 0 } };

  // Apply step 5 times
  for (let i = 0; i < 5; i++) {
    ({ grid, meta } = step(grid, meta));
  }

  // Check black cells: exactly (3,2), (3,3), (2,3)
  const blackCells = new Set();
  for (let idx = 0; idx < grid.cells.length; idx++) {
    if (grid.cells[idx] === 1) {
      const y = Math.floor(idx / w);
      const x = idx % w;
      blackCells.add(`${x},${y}`);
    }
  }
  assert.deepEqual(blackCells, new Set(['3,2', '3,3', '2,3']));

  // Check ant position and direction
  assert.deepEqual(meta.ant, { x: 1, y: 2, dir: 3 });

  // Check tick
  assert.equal(meta.tick, 5);
});

test('Wrap (5x5 all white)', () => {
  const w = 5, h = 5;
  let grid = { w, h, cells: Array(25).fill(0) };
  let meta = { tick: 0, ant: { x: 0, y: 2, dir: 2 } };

  ({ grid, meta } = step(grid, meta));

  // Cell (0,2) should be black
  const cellIndex = 2 * w + 0;
  assert.equal(grid.cells[cellIndex], 1);

  // All other cells should be white
  for (let i = 0; i < grid.cells.length; i++) {
    if (i !== cellIndex) {
      assert.equal(grid.cells[i], 0);
    }
  }

  // Check ant position and direction
  assert.deepEqual(meta.ant, { x: 4, y: 2, dir: 3 });
});

test('Highway periodicity (200x200 all white)', () => {
  const w = 200, h = 200;
  let grid = { w, h, cells: Array(40000).fill(0) };
  let meta = { tick: 0, ant: { x: 100, y: 100, dir: 0 } };

  // Run 10000 steps
  for (let i = 0; i < 10000; i++) {
    ({ grid, meta } = step(grid, meta));
  }
  const p0 = { x: meta.ant.x, y: meta.ant.y, dir: meta.ant.dir };

  // Run 104 more steps
  for (let i = 0; i < 104; i++) {
    ({ grid, meta } = step(grid, meta));
  }
  const p1 = { x: meta.ant.x, y: meta.ant.y, dir: meta.ant.dir };

  // Run 104 more steps
  for (let i = 0; i < 104; i++) {
    ({ grid, meta } = step(grid, meta));
  }
  const p2 = { x: meta.ant.x, y: meta.ant.y, dir: meta.ant.dir };

  // Assertions
  assert.equal(p0.dir, p1.dir);
  assert.equal(p1.dir, p2.dir);

  assert.equal(p1.x - p0.x, p2.x - p1.x);
  assert.equal(p1.y - p0.y, p2.y - p1.y);

  assert.equal(Math.abs(p1.x - p0.x), 2);
  assert.equal(Math.abs(p1.y - p0.y), 2);
});

test('Purity', () => {
  const w = 5, h = 5;
  const originalCells = Array(25).fill(0);
  const originalAnt = { x: 2, y: 2, dir: 0 };

  let grid = { w, h, cells: originalCells };
  let meta = { tick: 0, ant: originalAnt };

  // Store references before step
  const cellsRefBefore = grid.cells;
  const antRefBefore = meta.ant;

  ({ grid, meta } = step(grid, meta));

  // Check that input arrays/objects were not mutated
  assert.equal(originalCells, cellsRefBefore);
  assert.equal(originalAnt, antRefBefore);

  // Check that output cells is a different array
  assert.notEqual(grid.cells, cellsRefBefore);

  // Check that original cells are still all 0
  assert.deepEqual(originalCells, Array(25).fill(0));

  // Check that original ant is still unchanged
  assert.deepEqual(originalAnt, { x: 2, y: 2, dir: 0 });
});
