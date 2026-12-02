import type { RoomStatus } from './property';

export type Room = {
  id: string;
  number: string;
  status: RoomStatus;
  room_type_id: string;
  room_type: { id: string; name: string; price: number };
  current_tenant: { stay_id: string; tenant_id: string; name: string; check_in_date: string } | null;
};

export type Stay = {
  id: string;
  status: 'active' | 'ended';
  check_in_date: string;
  check_out_date: string | null;
  monthly_price: number;
  tenant?: { id: string; name: string; phone: string };
  room?: { id: string; number: string; status: RoomStatus };
  property?: { id: string; name: string };
};

export type Tenant = {
  id: string;
  name: string;
  phone: string;
  notes: string | null;
  current_stay?: Stay | null;
  stays?: Stay[];
  created_at: string;
};

export type TenantStatus = 'active' | 'left' | 'unplaced';

export type TenantInput = { name: string; phone: string; notes?: string };

export interface TenantRepository {
  rooms(token: string, propertyId: string): Promise<Room[]>;
  tenants(token: string, query: { status?: TenantStatus; propertyId?: string; q?: string }): Promise<Tenant[]>;
  tenant(token: string, id: string): Promise<Tenant>;
  checkIn(token: string, propertyId: string, roomId: string, input: ({ tenant: TenantInput } | { tenant_id: string }) & { check_in_date: string }): Promise<Stay>;
  createTenant(token: string, input: TenantInput): Promise<Tenant>;
  deleteTenant(token: string, id: string): Promise<void>;
  checkOut(token: string, stayId: string, date: string): Promise<Stay>;
  moveStay(token: string, stayId: string, input: { room_id: string; move_date: string }): Promise<Stay>;
  updateTenant(token: string, id: string, input: { name?: string; phone?: string; notes?: string | null }): Promise<Tenant>;
  updateRoom(token: string, propertyId: string, roomId: string, input: { number?: string; room_type_id?: string }): Promise<Room>;
  deleteRoom(token: string, propertyId: string, roomId: string): Promise<void>;
}
