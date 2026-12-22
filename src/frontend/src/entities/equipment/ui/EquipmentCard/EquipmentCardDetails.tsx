import {
  EQUIPMENT_STATE_LABELS,
  type IEquipmentResponse,
} from "@/entities/equipment";

interface EquipmentCardDetailsProps {
  equipment: IEquipmentResponse;
  categoryName?: string;
  locationLabel?: string;
}

export const EquipmentCardDetails = ({
  equipment,
  categoryName,
  locationLabel,
}: EquipmentCardDetailsProps) => (
  <div className="EquipmentCard__Details">
    <p>
      <span>Категория</span>
      {categoryName ?? "—"}
    </p>

    <p>
      <span>Локация</span>
      {locationLabel ?? "—"}
    </p>

    <p>
      <span>Инвентарный №</span>
      {equipment.inventory_number || "—"}
    </p>

    <p>
      <span>Серийный №</span>
      {equipment.serial_number || "—"}
    </p>

    <p className="EquipmentCard__State">
      <span>Состояние</span>
      <span
        className={`EquipmentCard__StateBadge EquipmentCard__StateBadge--${equipment.state}`}
      >
        {EQUIPMENT_STATE_LABELS[equipment.state]}
      </span>
    </p>
  </div>
);
