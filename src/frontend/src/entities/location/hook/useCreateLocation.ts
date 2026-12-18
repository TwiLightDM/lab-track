import { useMutation, useQueryClient } from "@tanstack/react-query";
import { locationApi } from "../api";
import type { ICreateLocationData } from "../model/types";

export const useCreateLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ICreateLocationData) => locationApi.createLocation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["Locations"],
      });
    },
  });
};
