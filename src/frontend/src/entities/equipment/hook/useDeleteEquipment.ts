import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentApi } from "../api";

export const useDeleteEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => equipmentApi.deleteEquipment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["Equipments"] });
    },
  });
};
