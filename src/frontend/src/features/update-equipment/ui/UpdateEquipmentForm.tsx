import { useEquipmentForm, useUpdateEquipment } from "@/entities/equipment";
import type { IEquipmentResponse } from "@/entities/equipment";

import { EquipmentFormFields } from "@/entities/equipment";
import { getApiErrorMessage } from "@/shared/api/errors/getApiErrorMessage";
import { Modal } from "@/shared/ui/Modal";

import "./UpdateEquipmentForm.sass";

interface UpdateEquipmentFormProps {
  equipment: IEquipmentResponse;
  onClose: () => void;
}

export const UpdateEquipmentForm = ({
  equipment,
  onClose,
}: UpdateEquipmentFormProps) => {
  const updateMutation = useUpdateEquipment();

  const {
    formData,
    image,
    setImage,
    validationError,
    locationOptions,
    categoryOptions,
    isLocationsLoading,
    isCategoriesLoading,
    isLocationsError,
    isCategoriesError,
    handleChange,
    handleSubmit,
  } = useEquipmentForm({
    initialData: {
      name: equipment.name,
      description: equipment.description,
      category_id: equipment.category_id,
      location_id: equipment.location_id,
      serial_number: equipment.serial_number,
      state: equipment.state,
    },
    onSubmit: (data) => {
      updateMutation.mutate(
        {
          id: equipment.id,
          data,
        },
        {
          onSuccess: onClose,
        },
      );
    },
  });

  const isPending = updateMutation.isPending;

  const handleImageChange = (nextImage: typeof image) => {
    setImage(nextImage);
    updateMutation.reset();
  };

  return (
    <Modal onClose={onClose}>
      <form className="UpdateEquipmentForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Редактирование оборудования</h2>

        <EquipmentFormFields
          className="UpdateEquipmentForm"
          formData={formData}
          onChange={handleChange}
          categoryOptions={categoryOptions}
          locationOptions={locationOptions}
          isCategoriesLoading={isCategoriesLoading}
          isLocationsLoading={isLocationsLoading}
          image={image}
          onImageChange={handleImageChange}
          existingImageUrl={equipment.image_url}
        />

        {(isCategoriesError || isLocationsError) && (
          <p className="UpdateEquipmentForm__Error">
            Не удалось загрузить категории или кабинеты.
          </p>
        )}

        {validationError && (
          <p className="UpdateEquipmentForm__Error">{validationError}</p>
        )}

        {updateMutation.isError && (
          <p className="UpdateEquipmentForm__Error">
            {getApiErrorMessage(updateMutation.error)}
          </p>
        )}

        <div className="UpdateEquipmentForm__Actions">
          <button
            className="UpdateEquipmentForm__Cancel"
            type="button"
            onClick={onClose}
            disabled={isPending}
          >
            Отмена
          </button>

          <button
            className="UpdateEquipmentForm__Submit"
            type="submit"
            disabled={isPending}
          >
            {isPending ? "Сохранение..." : "Сохранить"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
