import type { EquipmentState } from "./types";

export const EQUIPMENT_STATE_LABELS: Record<EquipmentState, string> = {
  idle: "Свободно",
  in_use: "Используется",
  maintenance_required: "Требуется обслуживание",
  in_repair: "В ремонте",
  written_off: "Списано",
};
