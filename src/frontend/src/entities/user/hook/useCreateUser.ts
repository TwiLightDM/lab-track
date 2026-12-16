import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi } from "../api";
import type { ICreateUserData } from "../model/types";

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ICreateUserData) => userApi.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["Users"] });
    },
  });
};
