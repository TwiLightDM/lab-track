import { useParams, Navigate, Link } from "react-router-dom";

import { type IEquipmentResponse } from "@/entities/equipment";
import { paths } from "@/app/router/paths";

import "./EquipmentDetailPage.sass";
import { useGetEquipmentById } from "@/entities/equipment/hook/useGetEquipmentById";

const EQUIPMENT_STATE_LABELS: Record<IEquipmentResponse["state"], string> = {
  idle: "Свободно",
  in_use: "Используется",
  maintenance_required: "Требуется обслуживание",
  in_repair: "В ремонте",
  written_off: "Списано",
};

export const EquipmentDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const equipmentId = Number(id);

  const { data, isLoading, isError } = useGetEquipmentById(equipmentId);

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

  return (
    <main className="EquipmentDetailPage">
      <div className="EquipmentDetailPage__Breadcrumbs">
        <Link to={paths.equipment.route}>Оборудование</Link>
        <span>→</span>
        <span>{equipment.name}</span>
      </div>

      <section className="EquipmentDetailPage__Card">
        <div className="EquipmentDetailPage__Main">
          <div className="EquipmentDetailPage__Image">
            {equipment.image_url ? (
              <img src={equipment.image_url} alt={equipment.name} />
            ) : (
              <span>Нет фотографии</span>
            )}
          </div>

          <div className="EquipmentDetailPage__Info">
            <h1 className="EquipmentDetailPage__Title">{equipment.name}</h1>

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
                <strong>{equipment.category_id}</strong>
              </p>

              <p>
                <span>Местоположение:</span>
                <strong>{equipment.location_id}</strong>
              </p>
            </div>

            <div
              className={`EquipmentDetailPage__State EquipmentDetailPage__State--${equipment.state}`}
            >
              {EQUIPMENT_STATE_LABELS[equipment.state]}
            </div>
          </div>
        </div>

        <div className="EquipmentDetailPage__Description">
          <h2>Описание</h2>
          <p>{equipment.description || "Описание отсутствует"}</p>
        </div>
      </section>
    </main>
  );
};
