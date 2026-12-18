import { useQuery } from "@tanstack/react-query";
import { equipmentCategoryApi } from "../api";

export const useGetEquipmentCategories = () => {
  return useQuery({
    queryKey: ["EquipmentCategories"],
    queryFn: () => equipmentCategoryApi.getEquipmentCategories(),
  });
};
