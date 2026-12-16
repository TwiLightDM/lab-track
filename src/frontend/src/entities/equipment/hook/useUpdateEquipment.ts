import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentApi } from "../api";
import type { IUpdateEquipmentData } from "../model/types";

interface IUpdateEquipmentParams {
  id: number;
  data: IUpdateEquipmentData | FormData;
}

export const useUpdateEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: IUpdateEquipmentParams) =>
      equipmentApi.updateEquipment(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["Equipments"] });
      queryClient.invalidateQueries({
        queryKey: ["Equipments", variables.id],
      });
    },
  });
};
