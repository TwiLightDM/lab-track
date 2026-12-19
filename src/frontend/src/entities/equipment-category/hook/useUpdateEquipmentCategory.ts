import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentCategoryApi } from "../api";
import type { IUpdateEquipmentCategoryData } from "../model/types";

interface IUpdateEquipmentCategoryParams {
  id: number;
  data: IUpdateEquipmentCategoryData;
}

export const useUpdateEquipmentCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: IUpdateEquipmentCategoryParams) =>
      equipmentCategoryApi.updateEquipmentCategory(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["EquipmentCategories"],
      });

      queryClient.invalidateQueries({
        queryKey: ["EquipmentCategories", variables.id],
      });
    },
  });
};
