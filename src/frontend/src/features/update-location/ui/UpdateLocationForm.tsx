import { useState, type FormEvent } from "react";

import {
  type ILocationResponse,
  useUpdateLocation,
  LocationFormFields,
} from "@/entities/location";
import { getApiErrorMessage } from "@/shared/api/errors/getApiErrorMessage";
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

  const handleAddressChange = (value: string) => {
    setAddress(value);
    updateLocation.reset();
  };

  const handleRoomChange = (value: string) => {
    setRoom(value);
    updateLocation.reset();
  };

  const handleIsActiveChange = (value: boolean) => {
    setIsActive(value);
    updateLocation.reset();
  };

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

        <LocationFormFields
          className="UpdateLocationForm"
          address={address}
          room={room}
          isActive={isActive}
          onAddressChange={handleAddressChange}
          onRoomChange={handleRoomChange}
          onIsActiveChange={handleIsActiveChange}
        />

        {updateLocation.isError && (
          <p className="UpdateLocationForm__Error">
            {getApiErrorMessage(updateLocation.error)}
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
