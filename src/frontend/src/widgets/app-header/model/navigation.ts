import type { UserRole } from "@/entities/user";
import { paths } from "@/app/router/paths";

export interface NavigationTab {
  label: string;
  path: string;
  icon: "profile" | "users";
}

export const ROLE_NAVIGATION: Record<UserRole, NavigationTab[]> = {
  admin: [
    {
      label: "Профиль",
      path: paths.profile.route,
      icon: "profile",
    },
    {
      label: "Управление пользователями",
      path: paths.users.route,
      icon: "users",
    },
  ],
  lab_assistant: [
    {
      label: "Профиль",
      path: paths.profile.route,
      icon: "profile",
    },
  ],
  lab_manager: [
    {
      label: "Профиль",
      path: paths.profile.route,
      icon: "profile",
    },
  ],
  repairman: [
    {
      label: "Профиль",
      path: paths.profile.route,
      icon: "profile",
    },
  ],
};
