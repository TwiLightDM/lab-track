import { $api } from "@/shared/api/axios";
import type {
  ICreateLocationData,
  ILocationResponse,
  IUpdateLocationData,
} from "../model/types";

const LOCATION_URL = "/locations";

export const locationApi = {
  getLocations: () => {
    return $api.get<ILocationResponse[]>(LOCATION_URL);
  },

  getLocationById: (id: number) => {
    return $api.get<ILocationResponse>(`${LOCATION_URL}/${id}`);
  },

  createLocation: (data: ICreateLocationData) => {
    return $api.post<ILocationResponse>(LOCATION_URL, data);
  },

  updateLocation: (id: number, data: IUpdateLocationData) => {
    return $api.patch<ILocationResponse>(`${LOCATION_URL}/${id}`, data);
  },

  deleteLocation: (id: number) => {
    return $api.delete<void>(`${LOCATION_URL}/${id}`);
  },
};
