import 'server-only';

import type { Room, Stay, Tenant, TenantRepository } from '@/domain/tenant';
import { apiRequest } from '@/infrastructure/http/api-client';

const id = encodeURIComponent;

export const apiTenantRepository: TenantRepository = {
  async rooms(token, propertyId) {
    return (await apiRequest<{ data: Room[] }>(`/properties/${id(propertyId)}/rooms`, { token })).data;
  },

  async tenants(token, { status, propertyId, q }) {
    const params = new URLSearchParams({ per_page: '100' });
    if (status) params.set('status', status);
    if (propertyId) params.set('property_id', propertyId);
    if (q) params.set('q', q);
    // ponytail: first 100 only; add paging when an account outgrows it (max 150 rooms per plan today).
    return (await apiRequest<{ data: Tenant[] }>(`/tenants?${params}`, { token })).data;
  },

  async tenant(token, tenantId) {
    return (await apiRequest<{ data: Tenant }>(`/tenants/${id(tenantId)}`, { token })).data;
  },

  async checkIn(token, propertyId, roomId, input) {
    return (await apiRequest<{ data: Stay }>(`/properties/${id(propertyId)}/rooms/${id(roomId)}/check-in`, { method: 'POST', token, body: input })).data;
  },

  async checkOut(token, stayId, date) {
    return (await apiRequest<{ data: Stay }>(`/stays/${id(stayId)}/check-out`, { method: 'POST', token, body: { check_out_date: date } })).data;
  },

  async moveStay(token, stayId, input) {
    return (await apiRequest<{ data: Stay }>(`/stays/${id(stayId)}/move`, { method: 'POST', token, body: input })).data;
  },

  async updateTenant(token, tenantId, input) {
    return (await apiRequest<{ data: Tenant }>(`/tenants/${id(tenantId)}`, { method: 'PATCH', token, body: input })).data;
  },

  async updateRoom(token, propertyId, roomId, input) {
    return (await apiRequest<{ data: Room }>(`/properties/${id(propertyId)}/rooms/${id(roomId)}`, { method: 'PATCH', token, body: input })).data;
  },

  async createTenant(token, input) {
    return (await apiRequest<{ data: Tenant }>('/tenants', { method: 'POST', token, body: input })).data;
  },

  async deleteTenant(token, tenantId) {
    await apiRequest(`/tenants/${id(tenantId)}`, { method: 'DELETE', token });
  },

  async deleteRoom(token, propertyId, roomId) {
    await apiRequest(`/properties/${id(propertyId)}/rooms/${id(roomId)}`, { method: 'DELETE', token });
  },
};
