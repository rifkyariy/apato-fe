import assert from 'node:assert/strict';

import { allRoomNumbers, cellTypes, floorOffsets, roomLabel, toRoomTypesPayload, typeIndexAt, type RoomPlan } from './room-plan.ts';

const base: RoomPlan = { floors: 2, perFloor: 8, format: 'floor', prefix: '', start: 1 };

assert.equal(roomLabel(base, 1, 1), '101');
assert.equal(roomLabel(base, 2, 8), '208');
assert.equal(roomLabel({ ...base, format: 'letter' }, 2, 3), 'B-03');
assert.equal(roomLabel({ ...base, format: 'sequence' }, 2, 1), '09');
assert.equal(roomLabel({ ...base, format: 'custom', prefix: 'MW-', start: 1 }, 1, 1), 'MW-001');
assert.equal(allRoomNumbers(base).length, 16);
assert.equal(roomLabel({ ...base, firstFloor: 3 }, 1, 2), '302');
assert.equal(roomLabel({ ...base, format: 'letter', firstFloor: 3 }, 1, 1), 'C-01');

const types = [{ name: 'AC', price: 1, count: 8 }, { name: 'Non-AC', price: 1, count: 8 }];
assert.equal(typeIndexAt(types, 7), 0);
assert.equal(typeIndexAt(types, 8), 1);
assert.equal(typeIndexAt(types, 16), undefined);

const payload = toRoomTypesPayload(base, types);
assert.equal(payload[0].room_numbers, '101, 102, 103, 104, 105, 106, 107, 108');
assert.equal(payload[1].room_numbers.split(', ')[0], '201');
assert.equal(toRoomTypesPayload(base, [{ name: 'X', price: 1, count: 0 }]).length, 0);

console.log('room-plan: lulus');

// Painted rooms: type 1 on 101 and 208 only, the rest type 0.
const painted = cellTypes(base, types).map((t, i) => (i === 0 || i === 15 ? 1 : 0));
const byPaint = toRoomTypesPayload(base, types, painted);
assert.equal(byPaint[1].room_numbers, '101, 208');
assert.equal(byPaint[0].room_numbers.split(', ').length, 14);
assert.equal(cellTypes({ ...base, floors: 3 }, types, painted).length, 24); // stale paint falls back to counts

// Continue numbering on a floor that already has rooms.
const floorOfNum = (n: string) => (/^(\d+)\d{2}$/.exec(n) ? Number(/^(\d+)\d{2}$/.exec(n)![1]) : null);
const offs = floorOffsets(['101', '102', '109', '201'], floorOfNum);
assert.deepEqual(offs, { 1: 9, 2: 1 });
assert.equal(roomLabel({ ...base, floors: 1, firstFloor: 1, offsets: offs }, 1, 1), '110');
assert.equal(roomLabel({ ...base, floors: 1, firstFloor: 3, offsets: offs }, 1, 1), '301');
