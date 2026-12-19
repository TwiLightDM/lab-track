import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentCategoryApi } from "../api";
import type { ICreateEquipmentCategoryData } from "../model/types";

export const useCreateEquipmentCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ICreateEquipmentCategoryData) =>
      equipmentCategoryApi.createEquipmentCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["EquipmentCategories"],
      });
    },
  });
};
