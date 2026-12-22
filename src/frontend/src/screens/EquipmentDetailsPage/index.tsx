import { useParams, Navigate, Link } from "react-router-dom";

import { useGetLocations } from "@/entities/location";
import { useGetEquipmentCategories } from "@/entities/equipment-category";
import { useGetEquipmentById } from "@/entities/equipment/hook/useGetEquipmentById";
import { paths } from "@/app/router/paths";

import { EquipmentDetailImage } from "./ui/EquipmentDetailImage";
import { EquipmentDetailProperties } from "./ui/EquipmentDetailProperties";
import { EquipmentDetailDescription } from "./ui/EquipmentDetailDescription";

import "./EquipmentDetailPage.sass";

export const EquipmentDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const equipmentId = Number(id);

  const { data, isLoading, isError } = useGetEquipmentById(equipmentId);
  const { data: locationsResponse } = useGetLocations();
  const { data: categoriesResponse } = useGetEquipmentCategories();

  if (!id || !Number.isInteger(equipmentId) || equipmentId <= 0) {
    return <Navigate to={paths.equipment.route} replace />;
  }

  if (isLoading) {
    return (
      <main className="EquipmentDetailPage">
        <p>Загрузка информации об оборудовании...</p>
      </main>
    );
  }

  if (isError || !data?.data) {
    return (
      <main className="EquipmentDetailPage">
        <p>Не удалось загрузить информацию об оборудовании.</p>
      </main>
    );
  }

  const equipment = data.data;

  const locations = locationsResponse?.data ?? [];
  const categories = categoriesResponse?.data ?? [];

  const location = locations.find(
    (location) => location.id === equipment.location_id,
  );

  const category = categories.find(
    (category) => category.id === equipment.category_id,
  );

  const locationName = location
    ? `${location.address}, кабинет ${location.room}`
    : "—";

  return (
    <main className="EquipmentDetailPage">
      <div className="EquipmentDetailPage__Breadcrumbs">
        <Link to={paths.equipment.route}>Оборудование</Link>
        <span>→</span>
        <span>{equipment.name}</span>
      </div>

      <section className="EquipmentDetailPage__Card">
        <div className="EquipmentDetailPage__Main">
          <EquipmentDetailImage
            imageUrl={equipment.image_url}
            equipmentName={equipment.name}
          />

          <div className="EquipmentDetailPage__Info">
            <h1 className="EquipmentDetailPage__Title">{equipment.name}</h1>

            <EquipmentDetailProperties
              equipment={equipment}
              categoryName={category?.name ?? "—"}
              locationName={locationName}
            />
          </div>
        </div>

        <EquipmentDetailDescription description={equipment.description} />
      </section>
    </main>
  );
};
