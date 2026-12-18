import { useState, type FormEvent } from "react";

import { useUpdateEquipment } from "@/entities/equipment";
import type {
  EquipmentState,
  ICreateEquipmentData,
  IEquipmentResponse,
} from "@/entities/equipment";
import { useGetLocations } from "@/entities/location";
import { useGetEquipmentCategories } from "@/entities/equipment-category";
import { Dropdown } from "@/shared/ui/Dropdown";
import { Modal } from "@/shared/ui/Modal";

import "./UpdateEquipmentForm.sass";

interface UpdateEquipmentFormProps {
  equipment: IEquipmentResponse;
  onClose: () => void;
}

const EQUIPMENT_STATE_LABELS: Record<EquipmentState, string> = {
  idle: "Свободно",
  in_use: "Используется",
  maintenance_required: "Требуется обслуживание",
  in_repair: "В ремонте",
  written_off: "Списано",
};

export const UpdateEquipmentForm = ({
  equipment,
  onClose,
}: UpdateEquipmentFormProps) => {
  const updateMutation = useUpdateEquipment();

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
    name: equipment.name,
    description: equipment.description,
    category_id: equipment.category_id,
    location_id: equipment.location_id,
    serial_number: equipment.serial_number,
    state: equipment.state,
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

      updateMutation.mutate(
        {
          id: equipment.id,
          data,
        },
        {
          onSuccess: onClose,
        },
      );

      return;
    }

    updateMutation.mutate(
      {
        id: equipment.id,
        data: formData,
      },
      {
        onSuccess: onClose,
      },
    );
  };

  const isPending = updateMutation.isPending;

  return (
    <Modal onClose={onClose}>
      <form className="UpdateEquipmentForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Редактирование оборудования</h2>

        <div className="UpdateEquipmentForm__Fields">
          <label className="UpdateEquipmentForm__Field">
            <span>Название оборудования</span>
            <input
              type="text"
              value={formData.name}
              onChange={(event) => handleChange("name", event.target.value)}
              required
            />
          </label>

          <label className="UpdateEquipmentForm__Field">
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

          <label className="UpdateEquipmentForm__Field">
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

          <label className="UpdateEquipmentForm__Field">
            <span>Категория</span>
            <Dropdown
              value={String(formData.category_id)}
              options={categoryOptions}
              placeholder={
                isCategoriesLoading
                  ? "Загрузка категорий..."
                  : "Выберите категорию"
              }
              onChange={(value) => handleChange("category_id", Number(value))}
            />
          </label>

          <label className="UpdateEquipmentForm__Field">
            <span>Кабинет</span>
            <Dropdown
              value={String(formData.location_id)}
              options={locationOptions}
              placeholder={
                isLocationsLoading
                  ? "Загрузка кабинетов..."
                  : "Выберите кабинет"
              }
              onChange={(value) => handleChange("location_id", Number(value))}
            />
          </label>

          <label className="UpdateEquipmentForm__Field">
            <span>Состояние</span>
            <Dropdown
              value={formData.state}
              options={stateOptions}
              onChange={(value) =>
                handleChange("state", value as EquipmentState)
              }
            />
          </label>

          <label className="UpdateEquipmentForm__Field">
            <span>Фотография оборудования</span>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setImage(event.target.files?.[0] ?? null)}
            />

            {equipment.image_url && !image && (
              <span className="UpdateEquipmentForm__Hint">
                Текущая фотография сохранится, если не выбрать новую.
              </span>
            )}

            {image && (
              <span className="UpdateEquipmentForm__Hint">
                Выбран файл: {image.name}
              </span>
            )}
          </label>
        </div>

        {(isCategoriesError || isLocationsError) && (
          <p className="UpdateEquipmentForm__Error">
            Не удалось загрузить категории или кабинеты.
          </p>
        )}

        {validationError && (
          <p className="UpdateEquipmentForm__Error">{validationError}</p>
        )}

        {updateMutation.isError && (
          <p className="UpdateEquipmentForm__Error">
            Не удалось сохранить изменения. Попробуйте ещё раз.
          </p>
        )}

        <div className="UpdateEquipmentForm__Actions">
          <button
            className="UpdateEquipmentForm__Cancel"
            type="button"
            onClick={onClose}
            disabled={isPending}
          >
            Отмена
          </button>

          <button
            className="UpdateEquipmentForm__Submit"
            type="submit"
            disabled={isPending}
          >
            {isPending ? "Сохранение..." : "Сохранить"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
