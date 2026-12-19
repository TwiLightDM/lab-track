import { $api } from "../../../shared/api/axios";
import type {
  IUserResponse,
  ICreateUserData,
  IUpdateUserData,
} from "../model/types";

const USER_URL = "/users";

export const userApi = {
  getUsers: () => {
    return $api.get<IUserResponse[]>(USER_URL);
  },

  createUser: (data: ICreateUserData) => {
    return $api.post<IUserResponse>(USER_URL, data);
  },

  getCurrentUser: () => {
    return $api.get<IUserResponse>(`${USER_URL}/me`);
  },

  getUserById: (id: number) => {
    return $api.get<IUserResponse>(`${USER_URL}/${id}`);
  },

  updateUser: (id: number, data: IUpdateUserData) => {
    return $api.patch<IUserResponse>(`${USER_URL}/${id}`, data);
  },

  deleteUser: (id: number) => {
    return $api.delete<void>(`${USER_URL}/${id}`);
  },
};
