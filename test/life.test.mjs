import { test } from 'node:test';
import { deepStrictEqual } from 'node:assert/strict';
import { step } from '../src/engines/life.mjs';

function gridFromRows(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const cells = [];
  for (const row of rows) {
    for (const ch of row) {
      cells.push(ch === '#' ? 1 : 0);
    }
  }
  return { w, h, cells };
}

test('Blinker (5x5, one step)', () => {
  const input = gridFromRows([
    '.....',
    '..#..',
    '..#..',
    '..#..',
    '.....'
  ]);
  const { grid: output } = step(input, {});
  const expected = gridFromRows([
    '.....',
    '.....',
    '.###.',
    '.....',
    '.....'
  ]);
  deepStrictEqual(output.cells, expected.cells);
});

test('Wrap discriminator (3x3)', () => {
  const input = gridFromRows(['###', '...', '...']);
  const { grid: state1 } = step(input, {});
  const expected1 = gridFromRows(['###', '###', '###']);
  deepStrictEqual(state1.cells, expected1.cells);

  const { grid: state2 } = step(state1, {});
  const expected2 = gridFromRows(['...', '...', '...']);
  deepStrictEqual(state2.cells, expected2.cells);
});

test('Block still life (4x4)', () => {
  const input = gridFromRows([
    '....',
    '.##.',
    '.##.',
    '....'
  ]);
  const { grid: output } = step(input, {});
  deepStrictEqual(output.cells, input.cells);
});

test('Purity', () => {
  const input = gridFromRows([
    '.....',
    '..#..',
    '..#..',
    '..#..',
    '.....'
  ]);
  const inputCopy = { ...input, cells: [...input.cells] };
  const { grid: output } = step(input, {});
  deepStrictEqual(input, inputCopy);
  deepStrictEqual(output.cells === input.cells, false);
});

test('Tick', () => {
  const input = gridFromRows(['...', '...', '...']);
  const { meta } = step(input, { tick: 0 });
  deepStrictEqual(meta.tick, 1);
});
