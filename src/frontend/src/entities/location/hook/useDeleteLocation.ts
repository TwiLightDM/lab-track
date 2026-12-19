import { useMutation, useQueryClient } from "@tanstack/react-query";
import { locationApi } from "../api";

export const useDeleteLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => locationApi.deleteLocation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["Locations"],
      });
    },
  });
};
