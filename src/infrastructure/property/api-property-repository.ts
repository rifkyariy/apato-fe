import 'server-only';

import type { Property, PropertyDashboard, PropertyRepository, RoomBatchResult } from '@/domain/property';
import { apiRequest } from '@/infrastructure/http/api-client';

export const apiPropertyRepository: PropertyRepository = {
  async list(token) {
    const { data } = await apiRequest<{ data: Property[] }>('/properties', { token });
    return data;
  },

  async create(token, input) {
    const { data } = await apiRequest<{ data: Property }>('/properties', { method: 'POST', token, body: input });
    return data;
  },

  async dashboard(token, propertyId) {
    const { data } = await apiRequest<{ data: PropertyDashboard }>(
      `/properties/${encodeURIComponent(propertyId)}/dashboard`,
      { token },
    );
    return data;
  },

  async createRoomTypes(token, propertyId, roomTypes) {
    const { data } = await apiRequest<{ data: RoomBatchResult }>(
      `/properties/${encodeURIComponent(propertyId)}/room-types`,
      { method: 'POST', token, body: { room_types: roomTypes } },
    );
    return data;
  },

  async addRooms(token, propertyId, roomTypeId, roomNumbers) {
    const { data } = await apiRequest<{ data: RoomBatchResult }>(
      `/properties/${encodeURIComponent(propertyId)}/room-types/${encodeURIComponent(roomTypeId)}/rooms`,
      { method: 'POST', token, body: { room_numbers: roomNumbers } },
    );
    return data;
  },

  async update(token, propertyId, input) {
    const { data } = await apiRequest<{ data: Property }>(`/properties/${encodeURIComponent(propertyId)}`, { method: 'PATCH', token, body: input });
    return data;
  },

  async updateRoomType(token, propertyId, roomTypeId, input) {
    await apiRequest(`/properties/${encodeURIComponent(propertyId)}/room-types/${encodeURIComponent(roomTypeId)}`, { method: 'PATCH', token, body: input });
  },

  async deleteRoomType(token, propertyId, roomTypeId) {
    await apiRequest(`/properties/${encodeURIComponent(propertyId)}/room-types/${encodeURIComponent(roomTypeId)}`, { method: 'DELETE', token });
  },
};
