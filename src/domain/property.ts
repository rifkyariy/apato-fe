export type Property = {
  id: string;
  name: string;
  address: string;
  created_at: string;
  updated_at: string;
};

export type RoomStatus = 'available' | 'occupied';

export type PropertyDashboard = {
  total_rooms: number;
  vacant_rooms: number;
  occupied_rooms: number;
  occupancy_percent: number;
  room_types: {
    id: string;
    name: string;
    price: number;
    rooms_count: number;
    rooms: { id: string; number: string; status: RoomStatus }[];
  }[];
};

export type RoomTypeInput = { name: string; price: number; room_numbers: string };

export type RoomBatchResult = {
  total_requested: number;
  total_created: number;
  skipped: string[];
};

export interface PropertyRepository {
  list(token: string): Promise<Property[]>;
  create(token: string, input: { name: string; address: string }): Promise<Property>;
  dashboard(token: string, propertyId: string): Promise<PropertyDashboard>;
  createRoomTypes(token: string, propertyId: string, roomTypes: RoomTypeInput[]): Promise<RoomBatchResult>;
  addRooms(token: string, propertyId: string, roomTypeId: string, roomNumbers: string): Promise<RoomBatchResult>;
  update(token: string, propertyId: string, input: { name: string; address: string }): Promise<Property>;
  updateRoomType(token: string, propertyId: string, roomTypeId: string, input: { name: string; price: number }): Promise<void>;
  deleteRoomType(token: string, propertyId: string, roomTypeId: string): Promise<void>;
}

export const MAX_PROPERTIES_PER_ACCOUNT = 3;
