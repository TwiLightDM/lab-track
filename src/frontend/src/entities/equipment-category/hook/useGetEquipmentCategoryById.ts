import { useQuery } from "@tanstack/react-query";
import { equipmentCategoryApi } from "../api";

export const useGetEquipmentCategoryById = (id: number) =>
  useQuery({
    queryKey: ["EquipmentCategories", id],
    queryFn: () => equipmentCategoryApi.getEquipmentCategoryById(id),
    enabled: Boolean(id),
  });
