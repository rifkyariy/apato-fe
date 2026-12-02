'use server';

import { redirect } from 'next/navigation';

import type { FieldErrors } from '@/domain/form';
import type { RoomTypeInput } from '@/domain/property';
import { propertyService, refreshAll } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/api-client';
import { routes } from '@/lib/routes';

export type CreatePropertyResult =
  | { ok: true; propertyId: string; created: number; requested: number; skipped: string[] }
  /** Set when the property was created but rooms failed: retry rooms only. */
  | { ok: false; step: 'info' | 'rooms'; message: string; fields: FieldErrors; propertyId?: string };

/** Only name, address and rooms have an API; the other wizard fields are not saved yet (see BACKEND-GAPS.md). */
export async function createPropertyWithRoomsAction(input: {
  propertyId?: string;
  name: string;
  address: string;
  roomTypes: RoomTypeInput[];
}): Promise<CreatePropertyResult> {
  let propertyId = input.propertyId;
  try {
    propertyId ??= (await propertyService.create({ name: input.name, address: input.address })).id;
  } catch (e) {
    if (e instanceof ApiError) {
      return { ok: false, step: 'info', message: e.message, fields: e.fields };
    }
    throw e;
  }

  try {
    const r = input.roomTypes.length
      ? await propertyService.createRoomTypes(propertyId, input.roomTypes)
      : { total_created: 0, total_requested: 0, skipped: [] };
    // Don't revalidate here: the layout would swap (bare → shell) and reset the wizard before the summary shows.
    return { ok: true, propertyId, created: r.total_created, requested: r.total_requested, skipped: r.skipped };
  } catch (e) {
    if (e instanceof ApiError) {
      return { ok: false, step: 'rooms', message: e.message, fields: e.fields, propertyId };
    }
    throw e;
  }
}

export async function openPropertyAction(propertyId: string): Promise<void> {
  refreshAll();
  redirect(`${routes.dashboard}?property=${encodeURIComponent(propertyId)}`);
}
