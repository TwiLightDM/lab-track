import { useState, type FormEvent } from "react";

import {
  type IEquipmentCategoryResponse,
  useUpdateEquipmentCategory,
} from "@/entities/equipment-category";
import { Modal } from "@/shared/ui/Modal";

import "./UpdateEquipmentCategoryForm.sass";

interface UpdateEquipmentCategoryFormProps {
  category: IEquipmentCategoryResponse;
  onClose: () => void;
}

export const UpdateEquipmentCategoryForm = ({
  category,
  onClose,
}: UpdateEquipmentCategoryFormProps) => {
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description);

  const updateCategory = useUpdateEquipmentCategory();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      return;
    }

    updateCategory.mutate(
      {
        id: category.id,
        data: {
          name: name.trim(),
          description: description.trim(),
        },
      },
      {
        onSuccess: onClose,
      },
    );
  };

  return (
    <Modal onClose={onClose}>
      <form className="UpdateEquipmentCategoryForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Редактирование категории</h2>

        <div className="UpdateEquipmentCategoryForm__Fields">
          <label className="UpdateEquipmentCategoryForm__Field">
            <span>Название</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Введите название категории"
              required
            />
          </label>

          <label className="UpdateEquipmentCategoryForm__Field">
            <span>Описание</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Введите описание категории"
              rows={4}
            />
          </label>
        </div>

        {updateCategory.isError && (
          <p className="UpdateEquipmentCategoryForm__Error">
            Не удалось обновить категорию. Попробуйте еще раз.
          </p>
        )}

        <div className="UpdateEquipmentCategoryForm__Actions">
          <button
            type="button"
            className="UpdateEquipmentCategoryForm__Cancel"
            onClick={onClose}
            disabled={updateCategory.isPending}
          >
            Отмена
          </button>

          <button
            type="submit"
            className="UpdateEquipmentCategoryForm__Submit"
            disabled={updateCategory.isPending}
          >
            {updateCategory.isPending ? "Сохранение..." : "Сохранить"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
