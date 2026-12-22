import { useQuery } from "@tanstack/react-query";
import { equipmentApi } from "../api";
import type { IGetEquipmentsParams } from "../model/types";

export const useGetEquipments = (params?: IGetEquipmentsParams) => {
  return useQuery({
    queryKey: ["Equipments", params],
    queryFn: () => equipmentApi.getEquipments(params),
    placeholderData: (previousData) => previousData,
  });
};
