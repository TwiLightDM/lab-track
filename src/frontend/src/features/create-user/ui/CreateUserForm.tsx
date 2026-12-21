import { useState, type FormEvent } from "react";

import { UserFormFields } from "@/entities/user";
import { useCreateUser, USER_ROLE_LABELS } from "@/entities/user";
import type { ICreateUserData, UserRole } from "@/entities/user";
import { getApiErrorMessage } from "@/shared/api/errors/getApiErrorMessage";
import Button from "@/shared/ui/Button";
import { Modal } from "@/shared/ui/Modal";

import "./CreateUserForm.sass";

interface CreateUserFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreateUserForm = ({
  onSuccess,
  onCancel,
}: CreateUserFormProps) => {
  const createUser = useCreateUser();

  const [formData, setFormData] = useState<ICreateUserData>({
    name: "",
    surname: "",
    email: "",
    password: "",
    role: "lab_assistant",
  });

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleChange = (field: keyof ICreateUserData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    createUser.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    createUser.mutate(formData, {
      onSuccess,
    });
  };

  const roleOptions = Object.entries(USER_ROLE_LABELS)
    .filter(([value]) => value !== "admin")
    .map(([value, label]) => ({
      value,
      label,
    }));

  return (
    <Modal onClose={onCancel}>
      <form className="CreateUserForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title CreateUserForm__Title">
          Создание пользователя
        </h2>

        <UserFormFields
          className="CreateUserForm"
          name={formData.name}
          surname={formData.surname}
          email={formData.email}
          role={formData.role}
          password={formData.password}
          passwordLabel="Пароль"
          roleOptions={roleOptions}
          isPasswordVisible={isPasswordVisible}
          isPasswordRequired
          onNameChange={(value) => handleChange("name", value)}
          onSurnameChange={(value) => handleChange("surname", value)}
          onEmailChange={(value) => handleChange("email", value)}
          onRoleChange={(value) => handleChange("role", value as UserRole)}
          onPasswordChange={(value) => handleChange("password", value)}
          onPasswordVisibilityChange={() =>
            setIsPasswordVisible((prev) => !prev)
          }
        />

        {createUser.isError && (
          <p className="CreateUserForm__Error">
            {getApiErrorMessage(createUser.error)}
          </p>
        )}

        <div className="CreateUserForm__Actions">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={createUser.isPending}
          >
            Отмена
          </Button>

          <Button type="submit" loading={createUser.isPending}>
            Создать
          </Button>
        </div>
      </form>
    </Modal>
  );
};
