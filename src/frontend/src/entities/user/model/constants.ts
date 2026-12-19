import type { UserRole } from "./types";

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: "Администратор",
  lab_assistant: "Лаборант",
  lab_manager: "Заведующий лабораторией",
  repairman: "Ремонтник",
};
