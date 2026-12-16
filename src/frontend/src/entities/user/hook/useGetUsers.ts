import { useQuery } from "@tanstack/react-query";
import { userApi } from "../api";

export const useGetUsers = () => {
  return useQuery({
    queryKey: ["Users"],
    queryFn: () => userApi.getUsers(),
    select: (response) => response.data,
  });
};
