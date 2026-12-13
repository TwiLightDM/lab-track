import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi } from "../api";
import type { IUpdateUserData } from "../model/types";

interface UpdateUserParams {
  id: number;
  data: IUpdateUserData;
}

export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: UpdateUserParams) =>
      userApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["Users"] });
    },
  });
};
