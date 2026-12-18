export interface IEquipmentCategoryResponse {
  id: number;
  name: string;
  description: string;
}

export interface ICreateEquipmentCategoryData {
  name: string;
  description: string;
}

export type IUpdateEquipmentCategoryData =
  Partial<ICreateEquipmentCategoryData>;
