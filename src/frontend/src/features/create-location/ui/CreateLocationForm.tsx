import { useState, type FormEvent } from "react";

import { useCreateLocation, LocationFormFields } from "@/entities/location";
import { getApiErrorMessage } from "@/shared/api/errors/getApiErrorMessage";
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

  const handleAddressChange = (value: string) => {
    setAddress(value);
    createLocation.reset();
  };

  const handleRoomChange = (value: string) => {
    setRoom(value);
    createLocation.reset();
  };

  const handleIsActiveChange = (value: boolean) => {
    setIsActive(value);
    createLocation.reset();
  };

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

        <LocationFormFields
          className="CreateLocationForm"
          address={address}
          room={room}
          isActive={isActive}
          onAddressChange={handleAddressChange}
          onRoomChange={handleRoomChange}
          onIsActiveChange={handleIsActiveChange}
        />

        {createLocation.isError && (
          <p className="CreateLocationForm__Error">
            {getApiErrorMessage(createLocation.error)}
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
