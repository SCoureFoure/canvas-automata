import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  lifeSeed,
  antSeed,
  sandSeed,
  wireworldSeed,
  wireworldProbe,
} from '../src/seeds.mjs';
import { step, HEAD, TAIL } from '../src/engines/wireworld.mjs';

test('lifeSeed: dims 64x64, exactly 5 live cells at the R-pentomino coords', () => {
  const { grid, meta } = lifeSeed();
  assert.equal(grid.w, 64);
  assert.equal(grid.h, 64);
  assert.equal(meta.tick, 0);
  const live = [];
  for (let y = 0; y < grid.h; y++) {
    for (let x = 0; x < grid.w; x++) {
      if (grid.cells[y * grid.w + x] !== 0) live.push([x, y]);
    }
  }
  const expected = [
    [32, 31], [33, 31],
    [31, 32], [32, 32],
    [32, 33],
  ];
  assert.equal(live.length, 5);
  for (const [x, y] of expected) {
    assert.ok(live.some(([lx, ly]) => lx === x && ly === y), `missing (${x},${y})`);
  }
});

test('antSeed: dims 96x96, all cells 0, ant state', () => {
  const { grid, meta } = antSeed();
  assert.equal(grid.w, 96);
  assert.equal(grid.h, 96);
  assert.ok(grid.cells.every((c) => c === 0));
  assert.deepEqual(meta, { tick: 0, ant: { x: 48, y: 48, dir: 0 } });
});

test('sandSeed: dims 60x40, counts, spot-checks', () => {
  const { grid } = sandSeed();
  assert.equal(grid.w, 60);
  assert.equal(grid.h, 40);
  const counts = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (const c of grid.cells) counts[c]++;
  assert.equal(counts[1], 21);
  assert.equal(counts[2], 99);
  assert.equal(counts[3], 112);
  const at = (x, y) => grid.cells[y * grid.w + x];
  assert.equal(at(10, 25), 1);
  assert.equal(at(15, 0), 2);
  assert.equal(at(35, 0), 3);
  assert.equal(at(0, 39), 0);
});

test('wireworldSeed: static shape (dims, one head, one tail, probe is wire)', () => {
  const { grid } = wireworldSeed();
  assert.equal(grid.w, 40);
  assert.equal(grid.h, 30);
  let heads = 0, tails = 0;
  for (const c of grid.cells) {
    if (c === HEAD) heads++;
    if (c === TAIL) tails++;
  }
  assert.equal(heads, 1);
  assert.equal(tails, 1);
  const probeIdx = wireworldProbe.y * grid.w + wireworldProbe.x;
  assert.equal(grid.cells[probeIdx], 1); // WIRE
});

test('wireworldSeed: clock never dies and the signal crosses the diode repeatedly', () => {
  let { grid, meta } = wireworldSeed();
  const probeIdx = wireworldProbe.y * grid.w + wireworldProbe.x;
  let probeHeadTicks = 0;
  for (let i = 0; i <= 200; i++) {
    const headCount = grid.cells.filter((c) => c === HEAD).length;
    assert.ok(headCount >= 1, `tick ${i}: head count was ${headCount}`);
    if (grid.cells[probeIdx] === HEAD) probeHeadTicks++;
    if (i < 200) ({ grid, meta } = step(grid, meta));
  }
  assert.ok(probeHeadTicks >= 2, `probe only held HEAD ${probeHeadTicks} time(s)`);
});

test('wireworldSeed: fresh-call purity', () => {
  const a = wireworldSeed();
  const b = wireworldSeed();
  assert.deepEqual(a.grid.cells, b.grid.cells);
  assert.notEqual(a.grid.cells, b.grid.cells);
});
