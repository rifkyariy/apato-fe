import type { SessionStore } from '@/domain/auth';
import type { Property, PropertyDashboard, PropertyRepository, RoomTypeInput } from '@/domain/property';

export function createPropertyService(repo: PropertyRepository, session: SessionStore) {
  const token = async (): Promise<string> => {
    const t = await session.get();
    if (!t) {
      throw new Error('No session.');
    }
    return t;
  };

  return {
    async list(): Promise<Property[]> {
      return repo.list(await token());
    },

    async create(input: { name: string; address: string }): Promise<Property> {
      return repo.create(await token(), input);
    },

    async dashboard(propertyId: string): Promise<PropertyDashboard> {
      return repo.dashboard(await token(), propertyId);
    },

    async listWithDashboards(): Promise<{ property: Property; dashboard: PropertyDashboard }[]> {
      const t = await token();
      const properties = await repo.list(t);
      return Promise.all(properties.map(async (property) => ({ property, dashboard: await repo.dashboard(t, property.id) })));
    },

    async addRooms(propertyId: string, roomTypeId: string, roomNumbers: string) {
      return repo.addRooms(await token(), propertyId, roomTypeId, roomNumbers);
    },

    async update(propertyId: string, input: { name: string; address: string }) {
      return repo.update(await token(), propertyId, input);
    },

    async updateRoomType(propertyId: string, roomTypeId: string, input: { name: string; price: number }) {
      return repo.updateRoomType(await token(), propertyId, roomTypeId, input);
    },

    async deleteRoomType(propertyId: string, roomTypeId: string) {
      return repo.deleteRoomType(await token(), propertyId, roomTypeId);
    },

    async createRoomTypes(propertyId: string, roomTypes: RoomTypeInput[]) {
      return repo.createRoomTypes(await token(), propertyId, roomTypes);
    },
  };
}
