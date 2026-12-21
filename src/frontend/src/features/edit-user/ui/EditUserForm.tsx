import { useState, type FormEvent } from "react";

import { UserFormFields, UserFormFooter } from "@/entities/user";
import { useUpdateUser, USER_ROLE_LABELS } from "@/entities/user";
import type { IUser, IUpdateUserData, UserRole } from "@/entities/user";
import { getApiErrorMessage } from "@/shared/api/errors/getApiErrorMessage";
import { Modal } from "@/shared/ui/Modal";

import "./EditUserForm.sass";

interface EditUserFormProps {
  user: IUser;
  onClose: () => void;
}

export const EditUserForm = ({ user, onClose }: EditUserFormProps) => {
  const updateUser = useUpdateUser();

  const [formData, setFormData] = useState<IUpdateUserData>({
    name: user.name,
    surname: user.surname,
    email: user.email,
    role: user.role,
  });

  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleChange = (field: keyof IUpdateUserData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    updateUser.reset();
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    updateUser.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const updatedData = Object.fromEntries(
      Object.entries(formData).filter(
        ([key, value]) => value !== user[key as keyof IUser],
      ),
    ) as IUpdateUserData;

    if (password) {
      updatedData.password = password;
    }

    if (Object.keys(updatedData).length === 0) {
      onClose();
      return;
    }

    updateUser.mutate(
      { id: user.id, data: updatedData },
      {
        onSuccess: onClose,
      },
    );
  };

  const roleOptions = Object.entries(USER_ROLE_LABELS)
    .filter(([value]) => value !== "admin")
    .map(([value, label]) => ({
      value,
      label,
    }));

  return (
    <Modal onClose={onClose}>
      <form className="EditUserForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Редактирование пользователя</h2>

        <UserFormFields
          className="EditUserForm"
          name={formData.name ?? ""}
          surname={formData.surname ?? ""}
          email={formData.email ?? ""}
          role={formData.role ?? user.role}
          password={password}
          passwordLabel="Новый пароль"
          passwordPlaceholder="Оставьте пустым, чтобы не менять"
          roleOptions={roleOptions}
          isPasswordVisible={isPasswordVisible}
          onNameChange={(value) => handleChange("name", value)}
          onSurnameChange={(value) => handleChange("surname", value)}
          onEmailChange={(value) => handleChange("email", value)}
          onRoleChange={(value) => handleChange("role", value as UserRole)}
          onPasswordChange={handlePasswordChange}
          onPasswordVisibilityChange={() =>
            setIsPasswordVisible((prev) => !prev)
          }
        />

        <UserFormFooter
          className="EditUserForm"
          isError={updateUser.isError}
          errorMessage={getApiErrorMessage(updateUser.error)}
        >
          <button
            className="EditUserForm__Cancel"
            type="button"
            onClick={onClose}
            disabled={updateUser.isPending}
          >
            Отмена
          </button>

          <button
            className="EditUserForm__Submit"
            type="submit"
            disabled={updateUser.isPending}
          >
            {updateUser.isPending ? "Сохранение..." : "Сохранить"}
          </button>
        </UserFormFooter>
      </form>
    </Modal>
  );
};
