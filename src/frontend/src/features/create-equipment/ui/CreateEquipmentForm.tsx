import {
  EquipmentFormFields,
  EquipmentFormFooter,
  useCreateEquipment,
  useEquipmentForm,
} from "@/entities/equipment";

import { getApiErrorMessage } from "@/shared/api/errors/getApiErrorMessage";
import { Modal } from "@/shared/ui/Modal";

import "./CreateEquipmentForm.sass";

interface CreateEquipmentFormProps {
  onClose: () => void;
}

export const CreateEquipmentForm = ({ onClose }: CreateEquipmentFormProps) => {
  const createMutation = useCreateEquipment();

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
      name: "",
      description: "",
      category_id: 0,
      location_id: 0,
      serial_number: "",
      state: "idle",
    },
    onSubmit: (data) => {
      createMutation.mutate(data, {
        onSuccess: onClose,
      });
    },
  });

  const handleImageChange = (image: File | null) => {
    setImage(image);
    createMutation.reset();
  };

  const isPending = createMutation.isPending;

  const errors = [
    ...(isCategoriesError || isLocationsError
      ? ["Не удалось загрузить категории или кабинеты."]
      : []),
    ...(validationError ? [validationError] : []),
    ...(createMutation.isError
      ? [getApiErrorMessage(createMutation.error)]
      : []),
  ];

  return (
    <Modal onClose={onClose}>
      <form className="CreateEquipmentForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Добавление оборудования</h2>

        <EquipmentFormFields
          className="CreateEquipmentForm"
          formData={formData}
          onChange={handleChange}
          categoryOptions={categoryOptions}
          locationOptions={locationOptions}
          isCategoriesLoading={isCategoriesLoading}
          isLocationsLoading={isLocationsLoading}
          image={image}
          onImageChange={handleImageChange}
        />

        <EquipmentFormFooter className="CreateEquipmentForm" errors={errors}>
          <button
            className="CreateEquipmentForm__Cancel"
            type="button"
            onClick={onClose}
            disabled={isPending}
          >
            Отмена
          </button>

          <button
            className="CreateEquipmentForm__Submit"
            type="submit"
            disabled={isPending}
          >
            {isPending ? "Сохранение..." : "Добавить"}
          </button>
        </EquipmentFormFooter>
      </form>
    </Modal>
  );
};
