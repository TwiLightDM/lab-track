import { useState, type FormEvent } from "react";

import type { ICreateEquipmentData } from "./types";

import { useGetLocations } from "@/entities/location";
import { useGetEquipmentCategories } from "@/entities/equipment-category";

type EquipmentFormSubmitData = ICreateEquipmentData | FormData;

interface UseEquipmentFormProps {
  initialData: ICreateEquipmentData;
  onSubmit: (data: EquipmentFormSubmitData) => void;
}

export const useEquipmentForm = ({
  initialData,
  onSubmit,
}: UseEquipmentFormProps) => {
  const {
    data: locations,
    isLoading: isLocationsLoading,
    isError: isLocationsError,
  } = useGetLocations();

  const {
    data: categories,
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useGetEquipmentCategories();

  const [formData, setFormData] = useState<ICreateEquipmentData>(initialData);
  const [image, setImage] = useState<File | null>(null);
  const [validationError, setValidationError] = useState("");

  const locationOptions =
    locations?.data
      .filter((location) => location.is_active)
      .map((location) => ({
        value: String(location.id),
        label: `${location.address}, каб. ${location.room}`,
      })) ?? [];

  const categoryOptions =
    categories?.data.map((category) => ({
      value: String(category.id),
      label: category.name,
    })) ?? [];

  const handleChange = (
    field: keyof ICreateEquipmentData,
    value: string | number | ICreateEquipmentData["state"],
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError("");

    if (!formData.category_id) {
      setValidationError("Выберите категорию оборудования.");
      return;
    }

    if (!formData.location_id) {
      setValidationError("Выберите кабинет.");
      return;
    }

    if (image) {
      const data = new FormData();

      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("category_id", String(formData.category_id));
      data.append("location_id", String(formData.location_id));
      data.append("serial_number", formData.serial_number);
      data.append("state", formData.state);
      data.append("image", image);

      onSubmit(data);
      return;
    }

    onSubmit(formData);
  };

  return {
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
  };
};
