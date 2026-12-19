import type { UserRole } from "@/entities/user";

export interface ManagementTab {
  label: string;
  path: string;
  roles: UserRole[];
}

export const MANAGEMENT_TABS: ManagementTab[] = [
  {
    label: "Пользователи",
    path: "users",
    roles: ["admin"],
  },
  {
    label: "Оборудование",
    path: "equipment",
    roles: ["lab_assistant", "lab_manager"],
  },
  {
    label: "Локации",
    path: "locations",
    roles: ["lab_assistant", "lab_manager"],
  },
  {
    label: "Категории",
    path: "categories",
    roles: ["lab_assistant", "lab_manager"],
  },
];
