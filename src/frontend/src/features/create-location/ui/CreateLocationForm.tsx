import { useState, type FormEvent } from "react";

import { useCreateLocation } from "@/entities/location";
import { Modal } from "@/shared/ui/Modal";

import "./CreateLocationForm.sass";

interface CreateLocationFormProps {
  onClose: () => void;
}

export const CreateLocationForm = ({ onClose }: CreateLocationFormProps) => {
  const [address, setAddress] = useState("");
  const [room, setRoom] = useState("");
  const [isActive, setIsActive] = useState(true);

  const createLocation = useCreateLocation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!address.trim() || !room.trim()) {
      return;
    }

    createLocation.mutate(
      {
        address: address.trim(),
        room: Number(room),
        is_active: isActive,
      },
      {
        onSuccess: onClose,
      },
    );
  };

  return (
    <Modal onClose={onClose}>
      <form className="CreateLocationForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Добавление локации</h2>

        <div className="CreateLocationForm__Fields">
          <label className="CreateLocationForm__Field">
            <span>Адрес</span>
            <input
              type="text"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Введите адрес"
              required
            />
          </label>

          <label className="CreateLocationForm__Field">
            <span>Номер кабинета</span>
            <input
              type="number"
              min="0"
              step="1"
              value={room}
              onChange={(event) => setRoom(event.target.value)}
              placeholder="Введите номер кабинета"
              required
            />
          </label>

          <label className="CreateLocationForm__Checkbox">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            <span>Локация активна</span>
          </label>
        </div>

        {createLocation.isError && (
          <p className="CreateLocationForm__Error">
            Не удалось создать локацию. Попробуйте еще раз.
          </p>
        )}

        <div className="CreateLocationForm__Actions">
          <button
            type="button"
            className="CreateLocationForm__Cancel"
            onClick={onClose}
            disabled={createLocation.isPending}
          >
            Отмена
          </button>

          <button
            type="submit"
            className="CreateLocationForm__Submit"
            disabled={createLocation.isPending}
          >
            {createLocation.isPending ? "Создание..." : "Создать"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
