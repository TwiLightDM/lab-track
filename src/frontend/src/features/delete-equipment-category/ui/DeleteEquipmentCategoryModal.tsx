import {
  type IEquipmentCategoryResponse,
  useDeleteEquipmentCategory,
} from "@/entities/equipment-category";
import { Modal } from "@/shared/ui/Modal";

import "./DeleteEquipmentCategoryModal.sass";

interface DeleteEquipmentCategoryModalProps {
  category: IEquipmentCategoryResponse;
  onClose: () => void;
}

export const DeleteEquipmentCategoryModal = ({
  category,
  onClose,
}: DeleteEquipmentCategoryModalProps) => {
  const deleteCategory = useDeleteEquipmentCategory();

  const handleDelete = () => {
    deleteCategory.mutate(category.id, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal onClose={onClose}>
      <div className="DeleteEquipmentCategoryModal">
        <h2 className="Modal__Title">Удаление категории</h2>

        <p className="DeleteEquipmentCategoryModal__Text">
          Вы действительно хотите удалить категорию «{category.name}»?
        </p>

        {deleteCategory.isError && (
          <p className="DeleteEquipmentCategoryModal__Error">
            Не удалось удалить категорию. Возможно, она используется
            оборудованием.
          </p>
        )}

        <div className="DeleteEquipmentCategoryModal__Actions">
          <button
            type="button"
            className="DeleteEquipmentCategoryModal__Cancel"
            onClick={onClose}
            disabled={deleteCategory.isPending}
          >
            Отмена
          </button>

          <button
            type="button"
            className="DeleteEquipmentCategoryModal__Confirm"
            onClick={handleDelete}
            disabled={deleteCategory.isPending}
          >
            {deleteCategory.isPending ? "Удаление..." : "Удалить"}
          </button>
        </div>
      </div>
    </Modal>
  );
};
