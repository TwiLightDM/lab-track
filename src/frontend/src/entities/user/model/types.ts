export type UserRole = "admin" | "lab_assistant" | "lab_manager" | "repairman";

export type IUser = {
  id: number;
  name: string;
  surname: string;
  email: string;
  role: UserRole;
  is_active: boolean;
};

export type IUserTokens = {
  access_token: string;
  refresh_token: string;
};

export type IUserResponse = IUser & {
  tokens: IUserTokens;
};

export type ICreateUserData = Omit<IUser, "id" | "is_active" | "tokens"> & {
  password: string;
};

export type IUpdateUserData = Partial<
  Omit<IUser, "id" | "is_active" | "tokens">
> & { password?: string };
