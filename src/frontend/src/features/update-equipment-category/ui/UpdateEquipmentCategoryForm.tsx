import { useState, type FormEvent } from "react";

import {
  EquipmentCategoryFormFields,
  type IEquipmentCategoryResponse,
  useUpdateEquipmentCategory,
} from "@/entities/equipment-category";
import { getApiErrorMessage } from "@/shared/api/errors/getApiErrorMessage";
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

  const handleNameChange = (value: string) => {
    setName(value);
    updateCategory.reset();
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    updateCategory.reset();
  };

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

        <EquipmentCategoryFormFields
          className="UpdateEquipmentCategoryForm"
          name={name}
          description={description}
          onNameChange={handleNameChange}
          onDescriptionChange={handleDescriptionChange}
        />

        {updateCategory.isError && (
          <p className="UpdateEquipmentCategoryForm__Error">
            {getApiErrorMessage(updateCategory.error)}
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
