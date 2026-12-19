import { useQuery } from "@tanstack/react-query";
import { locationApi } from "../api";

export const useGetLocationById = (id: number) =>
  useQuery({
    queryKey: ["Locations", id],
    queryFn: () => locationApi.getLocationById(id),
    enabled: Boolean(id),
  });
