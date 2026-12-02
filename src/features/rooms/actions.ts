'use server';


import type { FormState } from '@/domain/form';
import { propertyService, tenantService, refreshAll } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/api-client';

export async function checkInAction(propertyId: string, roomId: string, form: FormData): Promise<FormState> {
  const values = {
    name: String(form.get('name') ?? '').trim(),
    phone: String(form.get('phone') ?? '').trim(),
    check_in_date: String(form.get('check_in_date') ?? ''),
    notes: String(form.get('notes') ?? '').trim(),
  };
  try {
    await tenantService.checkIn(propertyId, roomId, {
      tenant: { name: values.name, phone: values.phone, ...(values.notes ? { notes: values.notes.slice(0, 500) } : {}) },
      check_in_date: values.check_in_date,
    });
  } catch (e) {
    if (e instanceof ApiError) {
      // API keys are "tenant.name" / "tenant.phone"; the form uses flat names.
      const fields = Object.fromEntries(Object.entries(e.fields).map(([k, v]) => [k.replace(/^tenant\./, ''), v]));
      return { message: e.message, fields, values };
    }
    throw e;
  }
  refreshAll();
  return { ok: true };
}

async function run(fn: () => Promise<unknown>): Promise<FormState> {
  try {
    await fn();
  } catch (e) {
    if (e instanceof ApiError) return { message: e.message, fields: e.fields };
    throw e;
  }
  refreshAll();
  return { ok: true };
}

export async function checkOutAction(stayId: string, date: string): Promise<FormState> {
  return run(() => tenantService.checkOut(stayId, date));
}

export async function moveStayAction(stayId: string, roomId: string, date: string): Promise<FormState> {
  return run(() => tenantService.moveStay(stayId, { room_id: roomId, move_date: date }));
}

export async function updateTenantAction(tenantId: string, input: { name: string; phone: string; notes: string }): Promise<FormState> {
  return run(() => tenantService.updateTenant(tenantId, { ...input, notes: input.notes || null }));
}

export async function updateRoomAction(propertyId: string, roomId: string, input: { number: string; room_type_id: string }): Promise<FormState> {
  return run(() => tenantService.updateRoom(propertyId, roomId, input));
}

export async function deleteRoomAction(propertyId: string, roomId: string): Promise<FormState> {
  return run(() => tenantService.deleteRoom(propertyId, roomId));
}

/** Deletes a whole floor; stops at the first failure so the message names the room that blocked it. */
export async function deleteRoomsAction(propertyId: string, roomIds: string[]): Promise<FormState> {
  return run(async () => {
    for (const id of roomIds) await tenantService.deleteRoom(propertyId, id);
  });
}

export async function updatePropertyAction(propertyId: string, input: { name: string; address: string }): Promise<FormState> {
  return run(() => propertyService.update(propertyId, input));
}

export async function updateRoomTypeAction(propertyId: string, roomTypeId: string, input: { name: string; price: number }): Promise<FormState> {
  return run(() => propertyService.updateRoomType(propertyId, roomTypeId, input));
}

export async function deleteRoomTypeAction(propertyId: string, roomTypeId: string): Promise<FormState> {
  return run(() => propertyService.deleteRoomType(propertyId, roomTypeId));
}

/** Calon penyewa: a tenant without a room yet (POST /tenants), placed later with check-in by `tenant_id`. */
export async function createTenantAction(form: FormData): Promise<FormState> {
  const values = { name: String(form.get('name') ?? '').trim(), phone: String(form.get('phone') ?? '').trim(), notes: String(form.get('notes') ?? '').trim() };
  try {
    await tenantService.createTenant({ name: values.name, phone: values.phone, ...(values.notes ? { notes: values.notes } : {}) });
  } catch (e) {
    if (e instanceof ApiError) return { message: e.message, fields: e.fields, values };
    throw e;
  }
  refreshAll();
  return { ok: true };
}

export async function deleteTenantAction(tenantId: string): Promise<FormState> {
  return run(() => tenantService.deleteTenant(tenantId));
}

export async function placeTenantAction(propertyId: string, roomId: string, tenantId: string, date: string): Promise<FormState> {
  return run(() => tenantService.checkIn(propertyId, roomId, { tenant_id: tenantId, check_in_date: date }));
}
