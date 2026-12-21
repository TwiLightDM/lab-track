import { useState, type FormEvent } from "react";

import {
  EquipmentCategoryFormFields,
  useCreateEquipmentCategory,
} from "@/entities/equipment-category";
import { getApiErrorMessage } from "@/shared/api/errors/getApiErrorMessage";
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

  const handleNameChange = (value: string) => {
    setName(value);
    createCategory.reset();
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    createCategory.reset();
  };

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

        <EquipmentCategoryFormFields
          className="CreateEquipmentCategoryForm"
          name={name}
          description={description}
          onNameChange={handleNameChange}
          onDescriptionChange={handleDescriptionChange}
        />

        {createCategory.isError && (
          <p className="CreateEquipmentCategoryForm__Error">
            {getApiErrorMessage(createCategory.error)}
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
