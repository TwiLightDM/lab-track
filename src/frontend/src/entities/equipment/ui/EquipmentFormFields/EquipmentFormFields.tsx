import type { ChangeEvent } from "react";

import {
  EQUIPMENT_STATE_LABELS,
  type EquipmentState,
  type ICreateEquipmentData,
} from "@/entities/equipment";
import { Dropdown } from "@/shared/ui/Dropdown";

interface EquipmentFormFieldsProps {
  className: string;
  formData: ICreateEquipmentData;
  onChange: (
    field: keyof ICreateEquipmentData,
    value: string | number | EquipmentState,
  ) => void;
  categoryOptions: { value: string; label: string }[];
  locationOptions: { value: string; label: string }[];
  isCategoriesLoading: boolean;
  isLocationsLoading: boolean;
  image: File | null;
  onImageChange: (image: File | null) => void;
  existingImageUrl?: string | null;
}

export const EquipmentFormFields = ({
  className,
  formData,
  onChange,
  categoryOptions,
  locationOptions,
  isCategoriesLoading,
  isLocationsLoading,
  image,
  onImageChange,
  existingImageUrl,
}: EquipmentFormFieldsProps) => {
  const stateOptions = Object.entries(EQUIPMENT_STATE_LABELS).map(
    ([value, label]) => ({
      value,
      label,
    }),
  );

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    onImageChange(event.target.files?.[0] ?? null);
  };

  return (
    <div className={`${className}__Fields`}>
      <label className={`${className}__Field`}>
        <span>Название оборудования</span>
        <input
          type="text"
          value={formData.name}
          onChange={(event) => onChange("name", event.target.value)}
          required
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Описание</span>
        <textarea
          value={formData.description}
          onChange={(event) => onChange("description", event.target.value)}
          rows={3}
          required
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Серийный номер</span>
        <input
          type="text"
          value={formData.serial_number}
          onChange={(event) => onChange("serial_number", event.target.value)}
          required
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Категория</span>
        <Dropdown
          value={formData.category_id ? String(formData.category_id) : ""}
          options={categoryOptions}
          placeholder={
            isCategoriesLoading ? "Загрузка категорий..." : "Выберите категорию"
          }
          onChange={(value) => onChange("category_id", Number(value))}
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Кабинет</span>
        <Dropdown
          value={formData.location_id ? String(formData.location_id) : ""}
          options={locationOptions}
          placeholder={
            isLocationsLoading ? "Загрузка кабинетов..." : "Выберите кабинет"
          }
          onChange={(value) => onChange("location_id", Number(value))}
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Состояние</span>
        <Dropdown
          value={formData.state}
          options={stateOptions}
          onChange={(value) => onChange("state", value as EquipmentState)}
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Фотография оборудования</span>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          aria-label="Фотография оборудования"
        />

        {existingImageUrl && !image && (
          <span className={`${className}__Hint`}>
            Текущая фотография сохранится, если не выбрать новую.
          </span>
        )}

        {image && (
          <span className={`${className}__Hint`}>
            Выбран файл: {image.name}
          </span>
        )}
      </label>
    </div>
  );
};
