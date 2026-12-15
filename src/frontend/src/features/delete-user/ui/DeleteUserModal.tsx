import { useDeleteUser } from "@/entities/user";
import type { IUser } from "@/entities/user";
import { Modal } from "@/shared/ui/Modal";

import "./DeleteUserModal.sass";

interface DeleteUserModalProps {
  user: IUser;
  onClose: () => void;
}

export const DeleteUserModal = ({ user, onClose }: DeleteUserModalProps) => {
  const { mutate, isPending, isError } = useDeleteUser();

  const handleDelete = () => {
    mutate(user.id, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal onClose={onClose}>
      <div className="DeleteUserModal">
        <h2 className="Modal__Title">Удаление пользователя</h2>

        <p className="Modal__Description">
          Вы уверены, что хотите удалить пользователя{" "}
          <strong>
            {user.name} {user.surname}
          </strong>
          ? Это действие нельзя отменить.
        </p>

        {isError && (
          <p className="DeleteUserModal__Error">
            Не удалось удалить пользователя. Попробуйте ещё раз.
          </p>
        )}

        <div className="DeleteUserModal__Actions">
          <button
            className="DeleteUserModal__Cancel"
            type="button"
            onClick={onClose}
            disabled={isPending}
          >
            Отмена
          </button>

          <button
            className="DeleteUserModal__Confirm"
            type="button"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? "Удаление..." : "Удалить"}
          </button>
        </div>
      </div>
    </Modal>
  );
};
