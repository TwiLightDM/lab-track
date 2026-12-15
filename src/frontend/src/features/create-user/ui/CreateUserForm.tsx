import { useState, type FormEvent } from "react";

import { useCreateUser, USER_ROLE_LABELS } from "@/entities/user";
import type { ICreateUserData, UserRole } from "@/entities/user";
import Button from "@/shared/ui/Button";
import { Dropdown } from "@/shared/ui/Dropdown";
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
  const { mutate, isPending, isError } = useCreateUser();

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
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    mutate(formData, {
      onSuccess,
    });
  };

  return (
    <Modal onClose={onCancel}>
      <form className="CreateUserForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title CreateUserForm__Title">
          Создание пользователя
        </h2>

        <div className="CreateUserForm__Fields">
          <label className="CreateUserForm__Field">
            <span>Имя</span>
            <input
              type="text"
              value={formData.name}
              onChange={(event) => handleChange("name", event.target.value)}
              required
            />
          </label>

          <label className="CreateUserForm__Field">
            <span>Фамилия</span>
            <input
              type="text"
              value={formData.surname}
              onChange={(event) => handleChange("surname", event.target.value)}
              required
            />
          </label>

          <label className="CreateUserForm__Field">
            <span>Email</span>
            <input
              type="email"
              value={formData.email}
              onChange={(event) => handleChange("email", event.target.value)}
              required
            />
          </label>

          <label className="CreateUserForm__Field">
            <span>Пароль</span>

            <div className="CreateUserForm__PasswordWrapper">
              <input
                type={isPasswordVisible ? "text" : "password"}
                value={formData.password}
                onChange={(event) =>
                  handleChange("password", event.target.value)
                }
                required
              />

              <button
                className="CreateUserForm__PasswordToggle"
                type="button"
                onClick={() => setIsPasswordVisible((prev) => !prev)}
                aria-label={
                  isPasswordVisible ? "Скрыть пароль" : "Показать пароль"
                }
                title={isPasswordVisible ? "Скрыть пароль" : "Показать пароль"}
              >
                {isPasswordVisible ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A11 11 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-3.1 3.8" />
                    <path d="M6.2 6.2C3.9 7.7 3 12 3 12s3.5 7 9 7a10 10 0 0 0 3-.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <label className="CreateUserForm__Field">
            <span>Роль</span>

            <Dropdown
              value={formData.role}
              options={Object.entries(USER_ROLE_LABELS).map(
                ([value, label]) => ({
                  value,
                  label,
                }),
              )}
              onChange={(value) => handleChange("role", value as UserRole)}
            />
          </label>
        </div>

        {isError && (
          <p className="CreateUserForm__Error">
            Не удалось создать пользователя. Попробуйте ещё раз.
          </p>
        )}

        <div className="CreateUserForm__Actions">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Отмена
          </Button>

          <Button type="submit" loading={isPending}>
            Создать
          </Button>
        </div>
      </form>
    </Modal>
  );
};
