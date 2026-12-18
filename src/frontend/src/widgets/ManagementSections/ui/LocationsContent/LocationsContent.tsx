import { useState } from "react";

import { type ILocationResponse, useGetLocations } from "@/entities/location";

import { CreateLocationForm } from "@/features/create-location/ui/CreateLocationForm";
import { UpdateLocationForm } from "@/features/update-location";
import { DeleteLocationModal } from "@/features/delete-location/ui/DeleteLocationModal";

import deleteIcon from "@/shared/assets/icons/delete.svg";
import editIcon from "@/shared/assets/icons/ruchka.svg";
import "../../ManagementSections.sass";

export const LocationsContent = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingLocation, setEditingLocation] =
    useState<ILocationResponse | null>(null);
  const [deletingLocation, setDeletingLocation] =
    useState<ILocationResponse | null>(null);

  const { data: locationsResponse, isLoading, isError } = useGetLocations();

  const locations = locationsResponse?.data ?? [];

  return (
    <section className="ManagementSections__Section">
      <div className="ManagementSections__SectionHeader">
        <h2 className="ManagementSections__SectionTitle">Локации</h2>

        <button
          type="button"
          className="ManagementSections__AddButton"
          onClick={() => setIsCreating(true)}
        >
          + Добавить локацию
        </button>
      </div>

      {isLoading ? (
        <p className="ManagementSections__Message">Загрузка локаций...</p>
      ) : isError ? (
        <p className="ManagementSections__Message ManagementSections__Message--Error">
          Не удалось загрузить локации.
        </p>
      ) : locations.length === 0 ? (
        <p className="ManagementSections__Message">
          Локации пока не добавлены.
        </p>
      ) : (
        <div className="ManagementSections__TableWrapper">
          <table className="ManagementSections__Table">
            <thead>
              <tr>
                <th>Адрес</th>
                <th>Кабинет</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>

            <tbody>
              {locations.map((location) => (
                <tr key={location.id}>
                  <td>{location.address}</td>
                  <td>{location.room}</td>

                  <td>
                    <span
                      className={`ManagementSections__State ${
                        location.is_active
                          ? "ManagementSections__State--Active"
                          : "ManagementSections__State--Inactive"
                      }`}
                    >
                      {location.is_active ? "Активна" : "Неактивна"}
                    </span>
                  </td>

                  <td>
                    <div className="ManagementSections__Actions">
                      <button
                        type="button"
                        className="ManagementSections__ActionButton"
                        onClick={() => setEditingLocation(location)}
                        aria-label={`Редактировать локацию ${location.room}`}
                      >
                        <img src={editIcon} alt="" />
                      </button>

                      <button
                        type="button"
                        className="ManagementSections__ActionButton ManagementSections__ActionButton--Delete"
                        onClick={() => setDeletingLocation(location)}
                        aria-label={`Удалить локацию ${location.room}`}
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
        <CreateLocationForm onClose={() => setIsCreating(false)} />
      )}

      {editingLocation && (
        <UpdateLocationForm
          location={editingLocation}
          onClose={() => setEditingLocation(null)}
        />
      )}

      {deletingLocation && (
        <DeleteLocationModal
          location={deletingLocation}
          onClose={() => setDeletingLocation(null)}
        />
      )}
    </section>
  );
};
