import { test } from 'node:test';
import assert from 'node:assert/strict';
import { step } from '../src/engines/sand.mjs';

test('straight fall (3x3)', () => {
  const grid = { w: 3, h: 3, cells: [0, 2, 0, 0, 0, 0, 0, 0, 0] };
  const r1 = step(grid, { tick: 0 });
  assert.deepStrictEqual(r1.grid.cells, [0, 0, 0, 0, 2, 0, 0, 0, 0]);

  const r2 = step(r1.grid, r1.meta);
  assert.deepStrictEqual(r2.grid.cells, [0, 0, 0, 0, 0, 0, 0, 2, 0]);

  const r3 = step(r2.grid, r2.meta);
  assert.deepStrictEqual(r3.grid.cells, [0, 0, 0, 0, 0, 0, 0, 2, 0]);
});

test('parity tie-break (3x2)', () => {
  const grid = { w: 3, h: 2, cells: [0, 2, 0, 0, 1, 0] };

  const even = step(grid, { tick: 0 });
  assert.deepStrictEqual(even.grid.cells, [0, 0, 0, 2, 1, 0]);

  const odd = step(grid, { tick: 1 });
  assert.deepStrictEqual(odd.grid.cells, [0, 0, 0, 0, 1, 2]);
});

test('water lateral parity (3x1)', () => {
  const grid = { w: 3, h: 1, cells: [0, 3, 0] };

  const even = step(grid, { tick: 0 });
  assert.deepStrictEqual(even.grid.cells, [3, 0, 0]);

  const odd = step(grid, { tick: 1 });
  assert.deepStrictEqual(odd.grid.cells, [0, 0, 3]);
});

test('single move per tick (3x1)', () => {
  const grid = { w: 3, h: 1, cells: [3, 0, 0] };
  const r = step(grid, { tick: 0 });
  assert.deepStrictEqual(r.grid.cells, [0, 3, 0]);
});

test('water prefers down over lateral (2x2)', () => {
  const grid = { w: 2, h: 2, cells: [3, 0, 0, 0] };
  const r = step(grid, { tick: 0 });
  assert.deepStrictEqual(r.grid.cells, [0, 0, 3, 0]);
});

test('wall blocks (3x2)', () => {
  const grid = { w: 3, h: 2, cells: [0, 2, 0, 1, 1, 1] };
  const r = step(grid, { tick: 0 });
  assert.deepStrictEqual(r.grid.cells, [0, 2, 0, 1, 1, 1]);
});

test('purity', () => {
  const cells = [0, 2, 0, 0, 0, 0, 0, 0, 0];
  const cellsCopy = cells.slice();
  const grid = { w: 3, h: 3, cells };
  const r = step(grid, { tick: 0 });

  assert.deepStrictEqual(cells, cellsCopy);
  assert.notStrictEqual(r.grid.cells, cells);
  assert.equal(r.meta.tick, 1);
});
