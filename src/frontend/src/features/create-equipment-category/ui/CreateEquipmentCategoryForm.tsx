import { useState, type FormEvent } from "react";

import { useCreateEquipmentCategory } from "@/entities/equipment-category";
import { Modal } from "@/shared/ui/Modal";

import "./CreateEquipmentCategoryForm.sass";

interface CreateEquipmentCategoryFormProps {
  onClose: () => void;
}

export const CreateEquipmentCategoryForm = ({
  onClose,
}: CreateEquipmentCategoryFormProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const createCategory = useCreateEquipmentCategory();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      return;
    }

    createCategory.mutate(
      {
        name: name.trim(),
        description: description.trim(),
      },
      {
        onSuccess: onClose,
      },
    );
  };

  return (
    <Modal onClose={onClose}>
      <form className="CreateEquipmentCategoryForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Добавление категории</h2>

        <div className="CreateEquipmentCategoryForm__Fields">
          <label className="CreateEquipmentCategoryForm__Field">
            <span>Название</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Введите название категории"
              required
            />
          </label>

          <label className="CreateEquipmentCategoryForm__Field">
            <span>Описание</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Введите описание категории"
              rows={4}
            />
          </label>
        </div>

        {createCategory.isError && (
          <p className="CreateEquipmentCategoryForm__Error">
            Не удалось создать категорию. Попробуйте еще раз.
          </p>
        )}

        <div className="CreateEquipmentCategoryForm__Actions">
          <button
            type="button"
            className="CreateEquipmentCategoryForm__Cancel"
            onClick={onClose}
            disabled={createCategory.isPending}
          >
            Отмена
          </button>

          <button
            type="submit"
            className="CreateEquipmentCategoryForm__Submit"
            disabled={createCategory.isPending}
          >
            {createCategory.isPending ? "Создание..." : "Создать"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
