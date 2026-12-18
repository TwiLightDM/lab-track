import { useMutation, useQueryClient } from "@tanstack/react-query";
import { locationApi } from "../api";
import type { IUpdateLocationData } from "../model/types";

export const useUpdateLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: IUpdateLocationData }) =>
      locationApi.updateLocation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["Locations"] });
    },
  });
};
