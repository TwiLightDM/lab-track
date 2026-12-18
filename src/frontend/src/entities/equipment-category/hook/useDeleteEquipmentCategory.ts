import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentCategoryApi } from "../api";

export const useDeleteEquipmentCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      equipmentCategoryApi.deleteEquipmentCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["EquipmentCategories"],
      });
    },
  });
};
