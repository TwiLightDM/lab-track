import { EQUIPMENT_STATE_LABELS } from "@/entities/equipment";
import { Dropdown } from "@/shared/ui/Dropdown";
import { useAuth } from "@/entities/user/hook/useAuth";
import type {
  EquipmentState,
  IGetEquipmentsParams,
} from "@/entities/equipment/model/types";
import type { ILocationResponse } from "@/entities/location/model/types";

import "./EquipmentFilters.sass";

interface EquipmentFiltersProps {
  filters: IGetEquipmentsParams;
  locations: ILocationResponse[];
  isLocationsLoading: boolean;
  isLocationsError: boolean;
  onChange: (filters: IGetEquipmentsParams) => void;
  onApply: () => void;
  onReset: () => void;
}

export const EquipmentFilters = ({
  filters,
  locations,
  isLocationsLoading,
  isLocationsError,
  onChange,
  onApply,
  onReset,
}: EquipmentFiltersProps) => {
  const { user } = useAuth();
  const handleLocationChange = (locationId: number) => {
    onChange({
      ...filters,
      location_id: filters.location_id === locationId ? undefined : locationId,
    });
  };

  return (
    <aside className="EquipmentFilters">
      <div className="EquipmentFilters__Section">
        <label className="EquipmentFilters__Label" htmlFor="equipment-name">
          Название
        </label>

        <input
          id="equipment-name"
          className="EquipmentFilters__Input"
          type="text"
          placeholder="Введите название"
          value={filters.name ?? ""}
          onChange={(event) =>
            onChange({
              ...filters,
              name: event.target.value,
            })
          }
        />
      </div>

      <div className="EquipmentFilters__Section">
        <label
          className="EquipmentFilters__Label"
          htmlFor="equipment-inventory-number"
        >
          Инвентарный номер
        </label>

        <input
          id="equipment-inventory-number"
          className="EquipmentFilters__Input"
          type="text"
          placeholder="Введите номер"
          value={filters.inventory_number ?? ""}
          onChange={(event) =>
            onChange({
              ...filters,
              inventory_number: event.target.value,
            })
          }
        />
      </div>
      {user?.role === "lab_manager" && (
        <div className="EquipmentFilters__Section">
          <label className="EquipmentFilters__Label" htmlFor="equipment-state">
            Состояние
          </label>

          <Dropdown
            value={filters.state ?? ""}
            placeholder="Все состояния"
            options={Object.entries(EQUIPMENT_STATE_LABELS).map(
              ([value, label]) => ({
                value,
                label,
              }),
            )}
            onChange={(value) =>
              onChange({
                ...filters,
                state: value ? (value as EquipmentState) : undefined,
              })
            }
          />
        </div>
      )}

      <div className="EquipmentFilters__Section">
        <h2 className="EquipmentFilters__Label">Помещение</h2>

        {isLocationsLoading ? (
          <p className="EquipmentFilters__Message">Загрузка помещений...</p>
        ) : isLocationsError ? (
          <p className="EquipmentFilters__Message">
            Не удалось загрузить помещения.
          </p>
        ) : locations.length ? (
          <div className="EquipmentFilters__Locations">
            {locations.map((location) => (
              <label
                key={location.id}
                className="EquipmentFilters__CheckboxLabel"
              >
                <input
                  type="checkbox"
                  checked={filters.location_id === location.id}
                  onChange={() => handleLocationChange(location.id)}
                />

                <span>
                  {location.address}, кабинет {location.room}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="EquipmentFilters__Message">Помещения не найдены.</p>
        )}
      </div>

      <div className="EquipmentFilters__Actions">
        <button
          className="EquipmentFilters__Apply"
          type="button"
          onClick={onApply}
        >
          Применить
        </button>

        <button
          className="EquipmentFilters__Reset"
          type="button"
          onClick={onReset}
        >
          Сбросить
        </button>
      </div>
    </aside>
  );
};
