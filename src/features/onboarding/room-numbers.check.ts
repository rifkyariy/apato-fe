import assert from 'node:assert/strict';

import { parseRoomNumbers } from './room-numbers.ts';

const ok: [string, string[]][] = [
  ['101-103', ['101', '102', '103']],
  ['201, 203, 205', ['201', '203', '205']],
  ['101-102, 110, 201A', ['101', '102', '110', '201A']],
  ['B-02', ['B-02']],
  ['A1, A2', ['A1', 'A2']],
  ['001-003', ['001', '002', '003']],
];
for (const [input, expected] of ok) {
  assert.deepEqual(parseRoomNumbers(input), { ok: true, numbers: expected }, input);
}

const fail: [string, string][] = [
  ['110-101', 'range_invalid'],
  ['101-103, 102', 'duplicate'],
  ['10$', 'invalid'],
  ['a1, A1', 'duplicate'],
  ['1-500', 'too_many'],
  ['101,,102', 'invalid'],
];
for (const [input, code] of fail) {
  const r = parseRoomNumbers(input);
  assert.equal(r.ok ? 'ok' : r.problem.code, code, input);
}

console.log(`room-numbers: ${ok.length + fail.length} vektor lulus`);
