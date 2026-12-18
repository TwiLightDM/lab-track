import { useState } from "react";

import {
  type EquipmentState,
  type IEquipmentResponse,
} from "@/entities/equipment";
import { useGetLocations } from "@/entities/location";
import { useGetEquipmentCategories } from "@/entities/equipment-category";
import { useGetEquipments } from "@/entities/equipment/hook/useGetEquipments";

import { CreateEquipmentForm } from "@/features/create-equipment/ui/CreateEquipmentForm";
import { UpdateEquipmentForm } from "@/features/update-equipment/ui/UpdateEquipmentForm";
import { DeleteEquipmentModal } from "@/features/delete-equipment/ui/DeleteEquipmentModal";

import deleteIcon from "@/shared/assets/icons/delete.svg";
import editIcon from "@/shared/assets/icons/ruchka.svg";
import "../../ManagementSections.sass";

const EQUIPMENT_STATE_LABELS: Record<EquipmentState, string> = {
  idle: "Свободно",
  in_use: "Используется",
  maintenance_required: "Требуется обслуживание",
  in_repair: "В ремонте",
  written_off: "Списано",
};

export const EquipmentContent = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingEquipment, setEditingEquipment] =
    useState<IEquipmentResponse | null>(null);
  const [deletingEquipment, setDeletingEquipment] =
    useState<IEquipmentResponse | null>(null);

  const {
    data: equipmentResponse,
    isLoading: isEquipmentLoading,
    isError: isEquipmentError,
  } = useGetEquipments();

  const { data: locationsResponse } = useGetLocations();
  const { data: categoriesResponse } = useGetEquipmentCategories();

  const equipments = equipmentResponse?.data ?? [];
  const locations = locationsResponse?.data ?? [];
  const categories = categoriesResponse?.data ?? [];

  const getLocationName = (locationId: number) => {
    const location = locations.find((item) => item.id === locationId);

    return location ? `${location.address}, каб. ${location.room}` : "—";
  };

  const getCategoryName = (categoryId: number) => {
    return categories.find((item) => item.id === categoryId)?.name ?? "—";
  };

  return (
    <section className="ManagementSections__Section">
      <div className="ManagementSections__SectionHeader">
        <h2 className="ManagementSections__SectionTitle">Оборудование</h2>

        <button
          type="button"
          className="ManagementSections__AddButton"
          onClick={() => setIsCreating(true)}
        >
          + Добавить оборудование
        </button>
      </div>

      {isEquipmentLoading ? (
        <p className="ManagementSections__Message">Загрузка оборудования...</p>
      ) : isEquipmentError ? (
        <p className="ManagementSections__Message ManagementSections__Message--Error">
          Не удалось загрузить оборудование.
        </p>
      ) : equipments.length === 0 ? (
        <p className="ManagementSections__Message">
          Оборудование пока не добавлено.
        </p>
      ) : (
        <div className="ManagementSections__TableWrapper">
          <table className="ManagementSections__Table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Инвентарный №</th>
                <th>Серийный №</th>
                <th>Категория</th>
                <th>Локация</th>
                <th>Состояние</th>
                <th>Действия</th>
              </tr>
            </thead>

            <tbody>
              {equipments.map((equipment) => (
                <tr key={equipment.id}>
                  <td>
                    <div className="ManagementSections__EquipmentName">
                      {equipment.image_url ? (
                        <img
                          src={equipment.image_url}
                          alt=""
                          className="ManagementSections__EquipmentImage"
                        />
                      ) : (
                        <div className="ManagementSections__EquipmentImage ManagementSections__EquipmentImage--Empty">
                          Нет фото
                        </div>
                      )}

                      <span>{equipment.name}</span>
                    </div>
                  </td>

                  <td>{equipment.inventory_number || "—"}</td>
                  <td>{equipment.serial_number || "—"}</td>
                  <td>{getCategoryName(equipment.category_id)}</td>
                  <td>{getLocationName(equipment.location_id)}</td>

                  <td>
                    <span
                      className={`ManagementSections__State ManagementSections__State--${equipment.state}`}
                    >
                      {EQUIPMENT_STATE_LABELS[equipment.state]}
                    </span>
                  </td>

                  <td>
                    <div className="ManagementSections__Actions">
                      <button
                        type="button"
                        className="ManagementSections__ActionButton"
                        onClick={() => setEditingEquipment(equipment)}
                        aria-label={`Редактировать ${equipment.name}`}
                      >
                        <img src={editIcon} alt="" />
                      </button>

                      <button
                        type="button"
                        className="ManagementSections__ActionButton ManagementSections__ActionButton--Delete"
                        onClick={() => setDeletingEquipment(equipment)}
                        aria-label={`Удалить ${equipment.name}`}
                      >
                        <img src={deleteIcon} alt="" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isCreating && (
        <CreateEquipmentForm onClose={() => setIsCreating(false)} />
      )}

      {editingEquipment && (
        <UpdateEquipmentForm
          equipment={editingEquipment}
          onClose={() => setEditingEquipment(null)}
        />
      )}

      {deletingEquipment && (
        <DeleteEquipmentModal
          equipment={deletingEquipment}
          onClose={() => setDeletingEquipment(null)}
        />
      )}
    </section>
  );
};
