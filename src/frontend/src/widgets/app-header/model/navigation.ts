import type { UserRole } from "@/entities/user";
import { paths } from "@/app/router/paths";

export interface NavigationTab {
  label: string;
  path: string;
  icon: "profile" | "users" | "equipment" | "management";
}

export const ROLE_NAVIGATION: Record<UserRole, NavigationTab[]> = {
  admin: [
    { label: "Профиль", path: paths.profile.route, icon: "profile" },
    {
      label: "Управление",
      path: paths.managementSection.url("users"),
      icon: "management",
    },
  ],

  lab_assistant: [
    { label: "Профиль", path: paths.profile.route, icon: "profile" },
    { label: "Оборудование", path: paths.equipment.route, icon: "equipment" },
    {
      label: "Управление",
      path: paths.managementSection.url("equipment"),
      icon: "management",
    },
  ],

  lab_manager: [
    { label: "Профиль", path: paths.profile.route, icon: "profile" },
    { label: "Оборудование", path: paths.equipment.route, icon: "equipment" },
    {
      label: "Управление",
      path: paths.managementSection.url("equipment"),
      icon: "management",
    },
  ],

  repairman: [
    { label: "Профиль", path: paths.profile.route, icon: "profile" },
    { label: "Оборудование", path: paths.equipment.route, icon: "equipment" },
  ],
};
