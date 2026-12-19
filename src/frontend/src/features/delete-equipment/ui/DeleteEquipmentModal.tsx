import { useDeleteEquipment } from "@/entities/equipment";
import type { IEquipmentResponse } from "@/entities/equipment";
import { Modal } from "@/shared/ui/Modal";

import "./DeleteEquipmentModal.sass";

interface DeleteEquipmentModalProps {
  equipment: IEquipmentResponse;
  onClose: () => void;
}

export const DeleteEquipmentModal = ({
  equipment,
  onClose,
}: DeleteEquipmentModalProps) => {
  const deleteMutation = useDeleteEquipment();

  const handleDelete = () => {
    deleteMutation.mutate(equipment.id, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal onClose={onClose}>
      <div className="DeleteEquipmentModal">
        <h2 className="Modal__Title">Удаление оборудования</h2>

        <p className="DeleteEquipmentModal__Text">
          Вы действительно хотите удалить оборудование «{equipment.name}»? Это
          действие нельзя отменить.
        </p>

        {deleteMutation.isError && (
          <p className="DeleteEquipmentModal__Error">
            Не удалось удалить оборудование. Попробуйте ещё раз.
          </p>
        )}

        <div className="DeleteEquipmentModal__Actions">
          <button
            className="DeleteEquipmentModal__Cancel"
            type="button"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            Отмена
          </button>

          <button
            className="DeleteEquipmentModal__Confirm"
            type="button"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Удаление..." : "Удалить"}
          </button>
        </div>
      </div>
    </Modal>
  );
};
