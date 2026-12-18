import { useState, type FormEvent } from "react";

import { useCreateEquipment } from "@/entities/equipment";
import type {
  EquipmentState,
  ICreateEquipmentData,
} from "@/entities/equipment";
import { useGetLocations } from "@/entities/location";
import { useGetEquipmentCategories } from "@/entities/equipment-category";

import { Dropdown } from "@/shared/ui/Dropdown";
import { Modal } from "@/shared/ui/Modal";

import "./CreateEquipmentForm.sass";

interface CreateEquipmentFormProps {
  onClose: () => void;
}

const EQUIPMENT_STATE_LABELS: Record<EquipmentState, string> = {
  idle: "Свободно",
  in_use: "Используется",
  maintenance_required: "Требуется обслуживание",
  in_repair: "В ремонте",
  written_off: "Списано",
};

export const CreateEquipmentForm = ({ onClose }: CreateEquipmentFormProps) => {
  const createMutation = useCreateEquipment();

  const {
    data: locations,
    isLoading: isLocationsLoading,
    isError: isLocationsError,
  } = useGetLocations();

  const {
    data: categories,
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useGetEquipmentCategories();

  const [formData, setFormData] = useState<ICreateEquipmentData>({
    name: "",
    description: "",
    category_id: 0,
    location_id: 0,
    serial_number: "",
    state: "idle",
  });

  const [image, setImage] = useState<File | null>(null);
  const [validationError, setValidationError] = useState("");

  const locationOptions =
    locations?.data
      .filter((location) => location.is_active)
      .map((location) => ({
        value: String(location.id),
        label: `${location.address}, каб. ${location.room}`,
      })) ?? [];

  const categoryOptions =
    categories?.data.map((category) => ({
      value: String(category.id),
      label: category.name,
    })) ?? [];

  const stateOptions = Object.entries(EQUIPMENT_STATE_LABELS).map(
    ([value, label]) => ({
      value,
      label,
    }),
  );

  const handleChange = (
    field: keyof ICreateEquipmentData,
    value: string | number | EquipmentState,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError("");

    if (!formData.category_id) {
      setValidationError("Выберите категорию оборудования.");
      return;
    }

    if (!formData.location_id) {
      setValidationError("Выберите кабинет.");
      return;
    }

    if (image) {
      const data = new FormData();

      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("category_id", String(formData.category_id));
      data.append("location_id", String(formData.location_id));
      data.append("serial_number", formData.serial_number);
      data.append("state", formData.state);
      data.append("image", image);

      createMutation.mutate(data, {
        onSuccess: onClose,
      });

      return;
    }

    createMutation.mutate(formData, {
      onSuccess: onClose,
    });
  };

  const isPending = createMutation.isPending;

  return (
    <Modal onClose={onClose}>
      <form className="CreateEquipmentForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Добавление оборудования</h2>

        <div className="CreateEquipmentForm__Fields">
          <label className="CreateEquipmentForm__Field">
            <span>Название оборудования</span>
            <input
              type="text"
              value={formData.name}
              onChange={(event) => handleChange("name", event.target.value)}
              required
            />
          </label>

          <label className="CreateEquipmentForm__Field">
            <span>Описание</span>
            <textarea
              value={formData.description}
              onChange={(event) =>
                handleChange("description", event.target.value)
              }
              rows={3}
              required
            />
          </label>

          <label className="CreateEquipmentForm__Field">
            <span>Серийный номер</span>
            <input
              type="text"
              value={formData.serial_number}
              onChange={(event) =>
                handleChange("serial_number", event.target.value)
              }
              required
            />
          </label>

          <label className="CreateEquipmentForm__Field">
            <span>Категория</span>
            <Dropdown
              value={formData.category_id ? String(formData.category_id) : ""}
              options={categoryOptions}
              placeholder={
                isCategoriesLoading
                  ? "Загрузка категорий..."
                  : "Выберите категорию"
              }
              onChange={(value) => handleChange("category_id", Number(value))}
            />
          </label>

          <label className="CreateEquipmentForm__Field">
            <span>Кабинет</span>
            <Dropdown
              value={formData.location_id ? String(formData.location_id) : ""}
              options={locationOptions}
              placeholder={
                isLocationsLoading
                  ? "Загрузка кабинетов..."
                  : "Выберите кабинет"
              }
              onChange={(value) => handleChange("location_id", Number(value))}
            />
          </label>

          <label className="CreateEquipmentForm__Field">
            <span>Состояние</span>
            <Dropdown
              value={formData.state}
              options={stateOptions}
              onChange={(value) =>
                handleChange("state", value as EquipmentState)
              }
            />
          </label>

          <label className="CreateEquipmentForm__Field">
            <span>Фотография оборудования</span>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setImage(event.target.files?.[0] ?? null)}
            />
            {image && (
              <span className="CreateEquipmentForm__Hint">
                Выбран файл: {image.name}
              </span>
            )}
          </label>
        </div>

        {(isCategoriesError || isLocationsError) && (
          <p className="CreateEquipmentForm__Error">
            Не удалось загрузить категории или кабинеты.
          </p>
        )}

        {validationError && (
          <p className="CreateEquipmentForm__Error">{validationError}</p>
        )}

        {createMutation.isError && (
          <p className="CreateEquipmentForm__Error">
            Не удалось создать оборудование. Попробуйте ещё раз.
          </p>
        )}

        <div className="CreateEquipmentForm__Actions">
          <button
            className="CreateEquipmentForm__Cancel"
            type="button"
            onClick={onClose}
            disabled={isPending}
          >
            Отмена
          </button>

          <button
            className="CreateEquipmentForm__Submit"
            type="submit"
            disabled={isPending}
          >
            {isPending ? "Сохранение..." : "Добавить"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
