import test from 'node:test';
import { deepStrictEqual, strictEqual } from 'node:assert/strict';
import { EMPTY, WIRE, HEAD, TAIL, step } from '../src/engines/wireworld.mjs';

test('Signal travels (1x5)', () => {
  const grid1 = { w: 1, h: 5, cells: [HEAD, WIRE, WIRE, WIRE, WIRE] };
  const meta1 = {};

  const result1 = step(grid1, meta1);
  deepStrictEqual(result1.grid.cells, [TAIL, HEAD, WIRE, WIRE, WIRE]);

  const result2 = step(result1.grid, result1.meta);
  deepStrictEqual(result2.grid.cells, [WIRE, TAIL, HEAD, WIRE, WIRE]);
});

test('Three-head suppression (3x3)', () => {
  const grid = {
    w: 3,
    h: 3,
    cells: [HEAD, HEAD, HEAD, EMPTY, WIRE, EMPTY, EMPTY, EMPTY, EMPTY]
  };
  const meta = {};

  const result = step(grid, meta);
  deepStrictEqual(result.grid.cells, [TAIL, TAIL, TAIL, EMPTY, WIRE, EMPTY, EMPTY, EMPTY, EMPTY]);
});

test('Electron dies at wire end (1x6)', () => {
  let grid = { w: 1, h: 6, cells: [HEAD, WIRE, WIRE, WIRE, WIRE, WIRE] };
  let meta = {};

  for (let i = 0; i < 6; i++) {
    const result = step(grid, meta);
    grid = result.grid;
    meta = result.meta;
  }

  deepStrictEqual(grid.cells, [WIRE, WIRE, WIRE, WIRE, WIRE, TAIL]);
  const headCount = grid.cells.filter(c => c === HEAD).length;
  strictEqual(headCount, 0);
});

test('Purity', () => {
  const original = [HEAD, WIRE, WIRE, WIRE, WIRE];
  const grid = { w: 1, h: 5, cells: original };
  const meta = {};

  step(grid, meta);

  deepStrictEqual(grid.cells, original);
  strictEqual(grid.cells === original, true);
});

test('Tick', () => {
  const grid = { w: 1, h: 1, cells: [WIRE] };
  const meta = { tick: 4 };

  const result = step(grid, meta);
  strictEqual(result.meta.tick, 5);
});
