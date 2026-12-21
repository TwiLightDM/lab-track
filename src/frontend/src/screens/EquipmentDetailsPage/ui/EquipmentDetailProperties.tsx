import {
  EQUIPMENT_STATE_LABELS,
  type IEquipmentResponse,
} from "@/entities/equipment";

interface EquipmentDetailPropertiesProps {
  equipment: IEquipmentResponse;
  categoryName: string;
  locationName: string;
}

export const EquipmentDetailProperties = ({
  equipment,
  categoryName,
  locationName,
}: EquipmentDetailPropertiesProps) => {
  return (
    <>
      <div className="EquipmentDetailPage__Properties">
        <p>
          <span>Инвентарный номер:</span>
          <strong>{equipment.inventory_number || "—"}</strong>
        </p>

        <p>
          <span>Серийный номер:</span>
          <strong>{equipment.serial_number || "—"}</strong>
        </p>

        <p>
          <span>Категория:</span>
          <strong>{categoryName}</strong>
        </p>

        <p>
          <span>Местоположение:</span>
          <strong>{locationName}</strong>
        </p>
      </div>

      <div
        className={`EquipmentDetailPage__State EquipmentDetailPage__State--${equipment.state}`}
      >
        {EQUIPMENT_STATE_LABELS[equipment.state]}
      </div>
    </>
  );
};
