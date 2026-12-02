'use server';


import type { FieldErrors } from '@/domain/form';
import type { RoomTypeInput } from '@/domain/property';
import { propertyService, refreshAll } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/api-client';

export type SaveRoomsResult =
  | { ok: true; created: number; requested: number; skipped: string[] }
  | { ok: false; message: string; fields: FieldErrors };

/** Rooms for existing types go to `addRooms`; the rest create new types. Totals are summed for one result. */
export async function addRoomsAction(propertyId: string, existing: { roomTypeId: string; room_numbers: string }[], newTypes: RoomTypeInput[]): Promise<SaveRoomsResult> {
  try {
    // Sequential, not Promise.all: each request counts against the same plan quota.
    const results = [];
    for (const e of existing) results.push(await propertyService.addRooms(propertyId, e.roomTypeId, e.room_numbers));
    if (newTypes.length) results.push(await propertyService.createRoomTypes(propertyId, newTypes));
    refreshAll();
    return {
      ok: true,
      created: results.reduce((t, r) => t + r.total_created, 0),
      requested: results.reduce((t, r) => t + r.total_requested, 0),
      skipped: results.flatMap((r) => r.skipped),
    };
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, message: e.message, fields: e.fields };
    throw e;
  }
}

export async function saveRoomTypesAction(propertyId: string, roomTypes: RoomTypeInput[]): Promise<SaveRoomsResult> {
  try {
    const r = await propertyService.createRoomTypes(propertyId, roomTypes);
    refreshAll();
    return { ok: true, created: r.total_created, requested: r.total_requested, skipped: r.skipped };
  } catch (e) {
    if (e instanceof ApiError) {
      return { ok: false, message: e.message, fields: e.fields };
    }
    throw e;
  }
}
