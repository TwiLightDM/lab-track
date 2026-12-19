import { useQuery } from "@tanstack/react-query";
import { locationApi } from "../api";

export const useGetLocations = () => {
  return useQuery({
    queryKey: ["Locations"],
    queryFn: () => locationApi.getLocations(),
  });
};
