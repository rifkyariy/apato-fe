export type NumberFormat = 'floor' | 'letter' | 'sequence' | 'custom';
export type RoomTypeDraft = { name: string; price: number; count: number };
/** `firstFloor` lets "Tambah kamar" continue after existing floors (default 1). */
/** `offsets[floor]` = highest existing room on that floor, so new rooms continue after it (Tambah kamar on an existing floor). */
export type RoomPlan = {
  floors: number; perFloor: number; format: NumberFormat; prefix: string; start: number; firstFloor?: number; offsets?: Record<number, number>;
};

const pad = (n: number, width: number) => String(n).padStart(width, '0');

export function roomLabel(plan: RoomPlan, planFloor: number, room: number): string {
  const floor = planFloor + (plan.firstFloor ?? 1) - 1;
  const total = plan.floors * plan.perFloor;
  const index = (floor - 1) * plan.perFloor + room;
  const n = room + (plan.offsets?.[floor] ?? 0);
  switch (plan.format) {
    case 'floor': return `${floor}${pad(n, 2)}`;
    case 'letter': return `${String.fromCharCode(64 + Math.min(floor, 26))}-${pad(n, 2)}`;
    case 'sequence': return pad(index, Math.max(2, String(total).length));
    case 'custom': return plan.prefix + pad(plan.start + index - 1, Math.max(3, String(plan.start + total - 1).length));
  }
}

export function allRoomNumbers(plan: RoomPlan): string[] {
  const out: string[] = [];
  for (let f = 1; f <= plan.floors; f++) {
    for (let r = 1; r <= plan.perFloor; r++) out.push(roomLabel(plan, f, r));
  }
  return out;
}

export function typeIndexAt(types: RoomTypeDraft[], i: number): number | undefined {
  let end = 0;
  for (const [t, type] of types.entries()) {
    end += type.count;
    if (i < end) return t;
  }
  return undefined;
}

/** Type index per room (plan order). A painted `assign` wins; otherwise types fill rooms in order by count. */
export type RoomAssign = (number | null)[];
export function cellTypes(plan: RoomPlan, types: RoomTypeDraft[], assign?: RoomAssign): RoomAssign {
  const total = plan.floors * plan.perFloor;
  if (assign?.length === total) return assign;
  return Array.from({ length: total }, (_, i) => typeIndexAt(types, i) ?? null);
}

export function toRoomTypesPayload(plan: RoomPlan, types: RoomTypeDraft[], assign?: RoomAssign) {
  const numbers = allRoomNumbers(plan);
  const cells = cellTypes(plan, types, assign);
  return types.flatMap((t, ti) => {
    const mine = numbers.filter((_, i) => cells[i] === ti);
    return mine.length ? [{ name: t.name.trim(), price: t.price, room_numbers: mine.join(', ') }] : [];
  });
}

/** Highest room number per floor from existing rooms ("109" → {1: 9}, "B-04" → {2: 4}); feeds `RoomPlan.offsets`. */
export function floorOffsets(numbers: string[], floorOf: (n: string) => number | null): Record<number, number> {
  const out: Record<number, number> = {};
  for (const n of numbers) {
    const f = floorOf(n);
    const r = /(\d{2})$/.exec(n);
    if (f && r) out[f] = Math.max(out[f] ?? 0, Number(r[1]));
  }
  return out;
}
