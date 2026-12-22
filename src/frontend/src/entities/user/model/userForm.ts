import type { Dispatch, SetStateAction } from "react";

interface UserRoleOption {
  value: string;
  label: string;
}

export const getUserRoleOptions = (
  labels: Record<string, string>,
): UserRoleOption[] =>
  Object.entries(labels)
    .filter(([value]) => value !== "admin")
    .map(([value, label]) => ({
      value,
      label,
    }));

export const updateUserFormField = <T extends object>(
  setFormData: Dispatch<SetStateAction<T>>,
  field: keyof T,
  value: string,
  reset: () => void,
) => {
  setFormData((prev) => ({
    ...prev,
    [field]: value,
  }));

  reset();
};
