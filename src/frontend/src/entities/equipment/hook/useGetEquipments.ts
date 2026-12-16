import { useQuery } from "@tanstack/react-query";
import { equipmentApi } from "../api";

export const useGetEquipments = () => {
  return useQuery({
    queryKey: ["Equipments"],
    queryFn: () => equipmentApi.getEquipments(),
  });
};
