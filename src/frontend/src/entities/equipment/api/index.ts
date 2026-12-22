import { $api } from "../../../shared/api/axios";
import type {
  IEquipmentsResponse,
  IEquipmentResponse,
  ICreateEquipmentData,
  IUpdateEquipmentData,
  IGetEquipmentsParams,
} from "../model/types";

const EQUIPMENT_URL = "/equipments";

export const equipmentApi = {
  getEquipments: (params?: IGetEquipmentsParams) => {
    return $api.get<IEquipmentsResponse>(EQUIPMENT_URL, {
      params,
    });
  },

  createEquipment: (data: ICreateEquipmentData | FormData) => {
    return $api.post<IEquipmentResponse>(EQUIPMENT_URL, data);
  },

  getEquipmentById: (id: number) => {
    return $api.get<IEquipmentResponse>(`${EQUIPMENT_URL}/${id}`);
  },

  updateEquipment: (id: number, data: IUpdateEquipmentData | FormData) => {
    return $api.patch<IEquipmentResponse>(`${EQUIPMENT_URL}/${id}`, data);
  },

  deleteEquipment: (id: number) => {
    return $api.delete<void>(`${EQUIPMENT_URL}/${id}`);
  },
};
