import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentApi } from "../api";
import type { ICreateEquipmentData } from "../model/types";

export const useCreateEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ICreateEquipmentData | FormData) =>
      equipmentApi.createEquipment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["Equipments"] });
    },
  });
};
