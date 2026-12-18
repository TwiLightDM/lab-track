import { $api } from "@/shared/api/axios";
import type {
  ICreateEquipmentCategoryData,
  IEquipmentCategoryResponse,
  IUpdateEquipmentCategoryData,
} from "../model/types";

const EQUIPMENT_CATEGORY_URL = "/equipment-categories";

export const equipmentCategoryApi = {
  getEquipmentCategories: () => {
    return $api.get<IEquipmentCategoryResponse[]>(EQUIPMENT_CATEGORY_URL);
  },

  getEquipmentCategoryById: (id: number) => {
    return $api.get<IEquipmentCategoryResponse>(
      `${EQUIPMENT_CATEGORY_URL}/${id}`,
    );
  },

  createEquipmentCategory: (data: ICreateEquipmentCategoryData) => {
    return $api.post<IEquipmentCategoryResponse>(EQUIPMENT_CATEGORY_URL, data);
  },

  updateEquipmentCategory: (id: number, data: IUpdateEquipmentCategoryData) => {
    return $api.patch<IEquipmentCategoryResponse>(
      `${EQUIPMENT_CATEGORY_URL}/${id}`,
      data,
    );
  },

  deleteEquipmentCategory: (id: number) => {
    return $api.delete<void>(`${EQUIPMENT_CATEGORY_URL}/${id}`);
  },
};
