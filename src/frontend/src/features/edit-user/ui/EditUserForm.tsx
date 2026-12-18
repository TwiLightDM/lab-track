import { useState, type FormEvent } from "react";
import { Dropdown } from "@/shared/ui/Dropdown";
import { useUpdateUser, USER_ROLE_LABELS } from "@/entities/user";
import type { IUser, IUpdateUserData, UserRole } from "@/entities/user";
import { Modal } from "@/shared/ui/Modal";

import "./EditUserForm.sass";

interface EditUserFormProps {
  user: IUser;
  onClose: () => void;
}

export const EditUserForm = ({ user, onClose }: EditUserFormProps) => {
  const { mutate, isPending, isError } = useUpdateUser();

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

    mutate(
      { id: user.id, data: updatedData },
      {
        onSuccess: onClose,
      },
    );
  };

  return (
    <Modal onClose={onClose}>
      <form className="EditUserForm" onSubmit={handleSubmit}>
        <h2 className="Modal__Title">Редактирование пользователя</h2>

        <div className="EditUserForm__Fields">
          <label className="EditUserForm__Field">
            <span>Имя</span>
            <input
              type="text"
              value={formData.name ?? ""}
              onChange={(event) => handleChange("name", event.target.value)}
              required
            />
          </label>

          <label className="EditUserForm__Field">
            <span>Фамилия</span>
            <input
              type="text"
              value={formData.surname ?? ""}
              onChange={(event) => handleChange("surname", event.target.value)}
              required
            />
          </label>

          <label className="EditUserForm__Field">
            <span>Email</span>
            <input
              type="email"
              value={formData.email ?? ""}
              onChange={(event) => handleChange("email", event.target.value)}
              required
            />
          </label>

          <label className="EditUserForm__Field">
            <span>Роль</span>

            <Dropdown
              value={formData.role ?? user.role}
              options={Object.entries(USER_ROLE_LABELS).map(
                ([value, label]) => ({
                  value,
                  label,
                }),
              )}
              onChange={(value) => handleChange("role", value as UserRole)}
            />
          </label>

          <label className="EditUserForm__Field">
            <span>Новый пароль</span>

            <div className="EditUserForm__PasswordWrapper">
              <input
                type={isPasswordVisible ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Оставьте пустым, чтобы не менять"
              />

              <button
                className="EditUserForm__PasswordToggle"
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
        </div>

        {isError && (
          <p className="EditUserForm__Error">
            Не удалось сохранить изменения. Попробуйте ещё раз.
          </p>
        )}

        <div className="EditUserForm__Actions">
          <button
            className="EditUserForm__Cancel"
            type="button"
            onClick={onClose}
            disabled={isPending}
          >
            Отмена
          </button>

          <button
            className="EditUserForm__Submit"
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
