import { Link } from "react-router-dom";

import type { IEquipmentResponse } from "@/entities/equipment";
import { useGetLocations } from "@/entities/location";
import { useGetEquipmentCategories } from "@/entities/equipment-category";
import { paths } from "@/app/router/paths";

import { EquipmentCardImage } from "./EquipmentCardImage";
import { EquipmentCardDetails } from "./EquipmentCardDetails";

import "./EquipmentCard.sass";

interface EquipmentCardProps {
  equipment: IEquipmentResponse;
}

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

  const locationLabel = location
    ? `${location.address}, кабинет ${location.room}`
    : undefined;

  return (
    <Link
      to={paths.equipmentDetail.url(equipment.id)}
      className="EquipmentCardLink"
    >
      <article className="EquipmentCard">
        <EquipmentCardImage
          imageUrl={equipment.image_url}
          name={equipment.name}
        />

        <div className="EquipmentCard__Content">
          <h3 className="EquipmentCard__Name">{equipment.name}</h3>

          <p className="EquipmentCard__Description">
            {equipment.description || "Описание отсутствует"}
          </p>

          <EquipmentCardDetails
            equipment={equipment}
            categoryName={category?.name}
            locationLabel={locationLabel}
          />
        </div>
      </article>
    </Link>
  );
};
