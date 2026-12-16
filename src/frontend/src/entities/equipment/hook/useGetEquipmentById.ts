import { useQuery } from "@tanstack/react-query";
import { equipmentApi } from "../api";

export const useGetEquipmentById = (id: number) => {
  return useQuery({
    queryKey: ["Equipments", id],
    queryFn: () => equipmentApi.getEquipmentById(id),
    enabled: !!id,
  });
};
