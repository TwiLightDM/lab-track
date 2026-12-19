import { type ILocationResponse, useDeleteLocation } from "@/entities/location";
import { Modal } from "@/shared/ui/Modal";

import "./DeleteLocationModal.sass";

interface DeleteLocationModalProps {
  location: ILocationResponse;
  onClose: () => void;
}

export const DeleteLocationModal = ({
  location,
  onClose,
}: DeleteLocationModalProps) => {
  const deleteLocation = useDeleteLocation();

  const handleDelete = () => {
    deleteLocation.mutate(location.id, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal onClose={onClose}>
      <div className="DeleteLocationModal">
        <h2 className="Modal__Title">Удаление локации</h2>

        <p className="DeleteLocationModal__Text">
          Вы действительно хотите удалить локацию «{location.address}, каб.{" "}
          {location.room}»?
        </p>

        {deleteLocation.isError && (
          <p className="DeleteLocationModal__Error">
            Не удалось удалить локацию. Возможно, она используется
            оборудованием.
          </p>
        )}

        <div className="DeleteLocationModal__Actions">
          <button
            type="button"
            className="DeleteLocationModal__Cancel"
            onClick={onClose}
            disabled={deleteLocation.isPending}
          >
            Отмена
          </button>

          <button
            type="button"
            className="DeleteLocationModal__Confirm"
            onClick={handleDelete}
            disabled={deleteLocation.isPending}
          >
            {deleteLocation.isPending ? "Удаление..." : "Удалить"}
          </button>
        </div>
      </div>
    </Modal>
  );
};
