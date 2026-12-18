import { useState, type FormEvent } from "react";

import { type ILocationResponse, useUpdateLocation } from "@/entities/location";
import { Modal } from "@/shared/ui/Modal";

import "./UpdateLocationForm.sass";

interface UpdateLocationFormProps {
  location: ILocationResponse;
  onClose: () => void;
}

export const UpdateLocationForm = ({
  location,
  onClose,
}: UpdateLocationFormProps) => {
  const [address, setAddress] = useState(location.address);
  const [room, setRoom] = useState(String(location.room));
  const [isActive, setIsActive] = useState(location.is_active);

  const updateLocation = useUpdateLocation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!address.trim() || !room.trim()) {
      return;
    }

    updateLocation.mutate(
      {
        id: location.id,
        data: {
          address: address.trim(),
          room: Number(room),
          is_active: isActive,
        },
      },
      {
        onSuccess: onClose,
      },
    );
  };

  return (
    <Modal onClose={onClose}>
      <form className="UpdateLocationForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Редактирование локации</h2>

        <div className="UpdateLocationForm__Fields">
          <label className="UpdateLocationForm__Field">
            <span>Адрес</span>
            <input
              type="text"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Введите адрес"
              required
            />
          </label>

          <label className="UpdateLocationForm__Field">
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

          <label className="UpdateLocationForm__Checkbox">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            <span>Локация активна</span>
          </label>
        </div>

        {updateLocation.isError && (
          <p className="UpdateLocationForm__Error">
            Не удалось обновить локацию. Попробуйте еще раз.
          </p>
        )}

        <div className="UpdateLocationForm__Actions">
          <button
            type="button"
            className="UpdateLocationForm__Cancel"
            onClick={onClose}
            disabled={updateLocation.isPending}
          >
            Отмена
          </button>

          <button
            type="submit"
            className="UpdateLocationForm__Submit"
            disabled={updateLocation.isPending}
          >
            {updateLocation.isPending ? "Сохранение..." : "Сохранить"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
