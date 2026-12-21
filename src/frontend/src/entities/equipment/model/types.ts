export type EquipmentState =
  "idle" | "in_use" | "maintenance_required" | "in_repair" | "written_off";

export interface IEquipmentResponse {
  id: number;
  category_id: number;
  description: string;
  image_url: string;
  inventory_number: string;
  location_id: number;
  name: string;
  serial_number: string;
  state: EquipmentState;
}

export interface ICreateEquipmentData {
  category_id: number;
  description: string;
  location_id: number;
  name: string;
  serial_number: string;
  state: EquipmentState;
}

export type IUpdateEquipmentData = Partial<ICreateEquipmentData>;

export interface IEquipmentResponse {
  id: number;
  category_id: number;
  description: string;
  image_url: string;
  inventory_number: string;
  location_id: number;
  name: string;
  serial_number: string;
  state: EquipmentState;
}

export interface IGetEquipmentsParams {
  name?: string;
  inventory_number?: string;
  state?: EquipmentState;
  location_id?: number;
  page?: number;
  limit?: number;
}
