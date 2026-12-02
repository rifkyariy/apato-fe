import type { SessionStore } from '@/domain/auth';
import type { TenantRepository } from '@/domain/tenant';

/** Binds every repository call to the current session token. */
export function createTenantService(repo: TenantRepository, session: SessionStore) {
  const token = async () => {
    const t = await session.get();
    if (!t) throw new Error('No session.');
    return t;
  };
  return {
    rooms: async (propertyId: string) => repo.rooms(await token(), propertyId),
    tenants: async (query: Parameters<TenantRepository['tenants']>[1]) => repo.tenants(await token(), query),
    tenant: async (tenantId: string) => repo.tenant(await token(), tenantId),
    checkIn: async (propertyId: string, roomId: string, input: Parameters<TenantRepository['checkIn']>[3]) =>
      repo.checkIn(await token(), propertyId, roomId, input),
    checkOut: async (stayId: string, date: string) => repo.checkOut(await token(), stayId, date),
    moveStay: async (stayId: string, input: Parameters<TenantRepository['moveStay']>[2]) => repo.moveStay(await token(), stayId, input),
    updateTenant: async (id: string, input: Parameters<TenantRepository['updateTenant']>[2]) => repo.updateTenant(await token(), id, input),
    updateRoom: async (propertyId: string, roomId: string, input: Parameters<TenantRepository['updateRoom']>[3]) =>
      repo.updateRoom(await token(), propertyId, roomId, input),
    deleteRoom: async (propertyId: string, roomId: string) => repo.deleteRoom(await token(), propertyId, roomId),
    createTenant: async (input: Parameters<TenantRepository['createTenant']>[1]) => repo.createTenant(await token(), input),
    deleteTenant: async (id: string) => repo.deleteTenant(await token(), id),
  };
}
