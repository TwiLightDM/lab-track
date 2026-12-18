import { Link } from "react-router-dom";

import type { IEquipmentResponse } from "@/entities/equipment";
import { useGetLocations } from "@/entities/location";
import { useGetEquipmentCategories } from "@/entities/equipment-category";
import { paths } from "@/app/router/paths";

import "./EquipmentCard.sass";

interface EquipmentCardProps {
  equipment: IEquipmentResponse;
}

const EQUIPMENT_STATE_LABELS: Record<IEquipmentResponse["state"], string> = {
  idle: "Свободно",
  in_use: "Используется",
  maintenance_required: "Требуется обслуживание",
  in_repair: "В ремонте",
  written_off: "Списано",
};

export const EquipmentCard = ({ equipment }: EquipmentCardProps) => {
  const { data: locationsResponse } = useGetLocations();
  const { data: categoriesResponse } = useGetEquipmentCategories();

  const locations = locationsResponse?.data ?? [];
  const categories = categoriesResponse?.data ?? [];

  const location = locations.find(
    (location) => location.id === equipment.location_id,
  );

  const category = categories.find(
    (category) => category.id === equipment.category_id,
  );

  return (
    <Link
      to={paths.equipmentDetail.url(equipment.id)}
      className="EquipmentCardLink"
    >
      <article className="EquipmentCard">
        <div className="EquipmentCard__Image">
          {equipment.image_url ? (
            <img src={equipment.image_url} alt={equipment.name} />
          ) : (
            <span>Нет фото</span>
          )}
        </div>

        <div className="EquipmentCard__Content">
          <h3 className="EquipmentCard__Name">{equipment.name}</h3>

          <p className="EquipmentCard__Description">
            {equipment.description || "Описание отсутствует"}
          </p>

          <div className="EquipmentCard__Details">
            <p>
              <span>Категория</span>
              {category?.name ?? "—"}
            </p>

            <p>
              <span>Локация</span>
              {location ? `${location.address}, кабинет ${location.room}` : "—"}
            </p>

            <p>
              <span>Инвентарный №</span>
              {equipment.inventory_number || "—"}
            </p>

            <p>
              <span>Серийный №</span>
              {equipment.serial_number || "—"}
            </p>
          </div>

          <span
            className={`EquipmentCard__State EquipmentCard__State--${equipment.state}`}
          >
            {EQUIPMENT_STATE_LABELS[equipment.state]}
          </span>
        </div>
      </article>
    </Link>
  );
};
