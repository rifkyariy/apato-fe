/** Client-side preview mirror of backend RoomNumberParser.php (business-rules §5.1); backend stays the source of truth. */

export type RoomNumberProblem =
  | { code: 'empty' }
  | { code: 'invalid'; part: string }
  | { code: 'range_invalid'; range: string }
  | { code: 'too_many'; requested: number; limit: number }
  | { code: 'duplicate'; number: string };

export type ParseResult = { ok: true; numbers: string[] } | { ok: false; problem: RoomNumberProblem };

const MAX_LENGTH = 20;
const MAX_RANGE_DIGITS = 18;
export const MAX_ROOMS_PER_REQUEST = 200;

export function parseRoomNumbers(input: string, maxRooms = MAX_ROOMS_PER_REQUEST): ParseResult {
  if (input.trim() === '') {
    return { ok: false, problem: { code: 'empty' } };
  }

  const items: { left: string; start?: number; end?: number }[] = [];
  let total = 0;

  for (const raw of input.split(',')) {
    const part = raw.trim();
    const range = /^(\d+)-(\d+)$/.exec(part);

    if (range) {
      const [, a, b] = range;
      if (a.length > MAX_RANGE_DIGITS || b.length > MAX_RANGE_DIGITS) {
        return { ok: false, problem: { code: 'invalid', part } };
      }
      if (Number(a) > Number(b)) {
        return { ok: false, problem: { code: 'range_invalid', range: part } };
      }
      items.push({ left: a, start: Number(a), end: Number(b) });
      total += Number(b) - Number(a) + 1;
      continue;
    }

    if (part === '' || part.length > MAX_LENGTH || !/^[A-Za-z0-9-]+$/.test(part) || !/[A-Za-z0-9]/.test(part)) {
      return { ok: false, problem: { code: 'invalid', part } };
    }
    items.push({ left: part });
    total += 1;
  }

  // Count before expanding so a huge range (1-99999999) cannot freeze the browser.
  if (total > maxRooms) {
    return { ok: false, problem: { code: 'too_many', requested: total, limit: maxRooms } };
  }

  const numbers: string[] = [];
  const seen = new Set<string>();
  for (const { left, start, end } of items) {
    const values = start === undefined || end === undefined
      ? [left]
      : Array.from({ length: end - start + 1 }, (_, i) => String(start + i).padStart(left.length, '0'));
    for (const value of values) {
      const key = value.toLowerCase();
      if (seen.has(key)) {
        return { ok: false, problem: { code: 'duplicate', number: value } };
      }
      seen.add(key);
      numbers.push(value);
    }
  }
  return { ok: true, numbers };
}

export function problemMessage(p: RoomNumberProblem): string {
  switch (p.code) {
    case 'empty': return 'Nomor kamar wajib diisi.';
    case 'invalid': return `"${p.part}" bukan nomor kamar yang valid. Pakai huruf, angka, atau tanda hubung.`;
    case 'range_invalid': return `Rentang ${p.range} terbalik. Tulis dari nomor kecil ke besar, mis. 101-110.`;
    case 'too_many': return `Maksimal ${p.limit} kamar sekali simpan (diminta ${p.requested}).`;
    case 'duplicate': return `Nomor ${p.number} ditulis lebih dari sekali.`;
  }
}
