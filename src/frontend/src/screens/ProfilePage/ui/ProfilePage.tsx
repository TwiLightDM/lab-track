import { useCallback, useEffect, useState, type FormEvent } from "react";
import { observer } from "mobx-react-lite";
import { Navigate } from "react-router-dom";

import { USER_ROLE_LABELS, useUpdateUser } from "@/entities/user";
import { useAuth } from "@/entities/user/hook/useAuth";
import { Notification } from "@/shared/ui/Notification";
import type { NotificationType } from "@/shared/ui/Notification";
import { paths } from "@/app/router/paths";

import "./ProfilePage.sass";

type ProfileSection = "personal" | "security";

type ProfileFormData = {
  name: string;
  surname: string;
  email: string;
};

type NotificationState = {
  type: NotificationType;
  message: string;
};

export const ProfilePage = observer(() => {
  const { user, refetchUser, logout } = useAuth();

  const [activeSection, setActiveSection] =
    useState<ProfileSection>("personal");
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<ProfileFormData>({
    name: "",
    surname: "",
    email: "",
  });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");
  const [notification, setNotification] = useState<NotificationState | null>(
    null,
  );

  const { mutateAsync, isPending } = useUpdateUser();

  useEffect(() => {
    if (!user) return;

    setProfileData({
      name: user.name,
      surname: user.surname,
      email: user.email,
    });
  }, [user]);

  const handleNotificationClose = useCallback(() => {
    setNotification(null);
  }, []);

  const showNotification = useCallback(
    (type: NotificationType, message: string) => {
      setNotification({ type, message });
    },
    [],
  );

  const handleProfileChange = useCallback(
    (field: keyof ProfileFormData, value: string) => {
      setProfileData((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    [],
  );

  const handleLogout = () => {
    logout();
  };

  const handleCancelEditing = () => {
    if (!user) return;

    setProfileData({
      name: user.name,
      surname: user.surname,
      email: user.email,
    });

    setIsEditing(false);
  };

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) return;

    setNotification(null);

    try {
      await mutateAsync({
        id: user.id,
        data: profileData,
      });

      setIsEditing(false);
      showNotification("success", "Личные данные успешно сохранены!");

      try {
        await refetchUser();
      } catch {
        // PATCH уже выполнен успешно, поэтому уведомление не меняем.
      }
    } catch {
      showNotification("error", "Не удалось сохранить изменения.");
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError("");
    setNotification(null);

    if (!user) return;

    if (password.length < 8) {
      setValidationError("Пароль должен содержать минимум 8 символов.");
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Пароли не совпадают.");
      return;
    }

    try {
      await mutateAsync({
        id: user.id,
        data: { password },
      });

      setPassword("");
      setConfirmPassword("");

      showNotification("success", "Пароль успешно изменён!");
    } catch {
      showNotification("error", "Не удалось изменить пароль.");
    }
  };

  if (!user) {
    return <Navigate to={paths.login.route} replace />;
  }

  return (
    <main className="ProfilePage">
      <div className="ProfilePage__Layout">
        <aside className="ProfilePage__Sidebar">
          <div className="ProfilePage__User">
            <div className="ProfilePage__Avatar">
              {user.name.charAt(0)}
              {user.surname.charAt(0)}
            </div>

            <h2 className="ProfilePage__UserName">
              {user.name} {user.surname}
            </h2>

            <p className="ProfilePage__UserRole">
              {USER_ROLE_LABELS[user.role]}
            </p>
          </div>

          <nav className="ProfilePage__Navigation">
            <button
              className={`ProfilePage__NavButton ${
                activeSection === "personal"
                  ? "ProfilePage__NavButton--Active"
                  : ""
              }`}
              type="button"
              onClick={() => setActiveSection("personal")}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
              Личные данные
            </button>

            <button
              className={`ProfilePage__NavButton ${
                activeSection === "security"
                  ? "ProfilePage__NavButton--Active"
                  : ""
              }`}
              type="button"
              onClick={() => setActiveSection("security")}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              Безопасность
            </button>
          </nav>

          <button
            className="ProfilePage__LogoutButton"
            type="button"
            onClick={handleLogout}
          >
            Выйти
          </button>
        </aside>

        <section className="ProfilePage__Content">
          {activeSection === "personal" ? (
            <>
              <div className="ProfilePage__ContentHeader">
                <h1 className="ProfilePage__Title">Личные данные</h1>

                {!isEditing && (
                  <button
                    className="ProfilePage__EditButton"
                    type="button"
                    onClick={() => setIsEditing(true)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m16 4 4 4" />
                      <path d="M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z" />
                    </svg>
                    Изменить
                  </button>
                )}
              </div>

              <p className="ProfilePage__Description">
                Информация о вашей учётной записи в системе LAB TRACK.
              </p>

              <form
                className="ProfilePage__PersonalForm"
                onSubmit={handleProfileSubmit}
              >
                <div className="ProfilePage__Details">
                  <div className="ProfilePage__Info">
                    <span className="ProfilePage__InfoLabel">Фамилия</span>

                    {isEditing ? (
                      <input
                        className="ProfilePage__InfoInput"
                        type="text"
                        value={profileData.surname}
                        onChange={(event) =>
                          handleProfileChange("surname", event.target.value)
                        }
                        required
                      />
                    ) : (
                      <div className="ProfilePage__InfoValue">
                        {user.surname}
                      </div>
                    )}
                  </div>

                  <div className="ProfilePage__Info">
                    <span className="ProfilePage__InfoLabel">Имя</span>

                    {isEditing ? (
                      <input
                        className="ProfilePage__InfoInput"
                        type="text"
                        value={profileData.name}
                        onChange={(event) =>
                          handleProfileChange("name", event.target.value)
                        }
                        required
                      />
                    ) : (
                      <div className="ProfilePage__InfoValue">{user.name}</div>
                    )}
                  </div>

                  <div className="ProfilePage__Info">
                    <span className="ProfilePage__InfoLabel">
                      Электронная почта
                    </span>

                    {isEditing ? (
                      <input
                        className="ProfilePage__InfoInput"
                        type="email"
                        value={profileData.email}
                        onChange={(event) =>
                          handleProfileChange("email", event.target.value)
                        }
                        required
                      />
                    ) : (
                      <div className="ProfilePage__InfoValue">{user.email}</div>
                    )}
                  </div>
                </div>

                <div className="ProfilePage__AccountInfo">
                  <span>Статус учётной записи</span>

                  <span
                    className={`ProfilePage__Status ${
                      user.is_active
                        ? "ProfilePage__Status--Active"
                        : "ProfilePage__Status--Inactive"
                    }`}
                  >
                    {user.is_active ? "Активна" : "Неактивна"}
                  </span>
                </div>

                {isEditing && (
                  <div className="ProfilePage__EditActions">
                    <button
                      className="ProfilePage__Cancel"
                      type="button"
                      onClick={handleCancelEditing}
                      disabled={isPending}
                    >
                      Отмена
                    </button>

                    <button
                      className="ProfilePage__Submit"
                      type="submit"
                      disabled={isPending}
                    >
                      {isPending ? "Сохранение..." : "Сохранить"}
                    </button>
                  </div>
                )}
              </form>
            </>
          ) : (
            <>
              <h1 className="ProfilePage__Title">Безопасность</h1>

              <p className="ProfilePage__Description">
                Управление безопасностью вашей учётной записи.
              </p>

              <div className="ProfilePage__Security">
                <h2 className="ProfilePage__Subtitle">Смена пароля</h2>

                <form
                  className="ProfilePage__Form"
                  onSubmit={handlePasswordSubmit}
                >
                  <label className="ProfilePage__FormField">
                    <span>Новый пароль</span>

                    <input
                      type="password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setValidationError("");
                      }}
                      placeholder="Минимум 8 символов"
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />
                  </label>

                  <label className="ProfilePage__FormField">
                    <span>Подтвердите новый пароль</span>

                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        setValidationError("");
                      }}
                      placeholder="Повторите пароль"
                      autoComplete="new-password"
                      required
                    />
                  </label>

                  <p className="ProfilePage__Hint">
                    Пароль должен содержать минимум 8 символов.
                  </p>

                  {validationError && (
                    <p className="ProfilePage__Error">{validationError}</p>
                  )}

                  <button
                    className="ProfilePage__Submit"
                    type="submit"
                    disabled={isPending}
                  >
                    {isPending ? "Сохранение..." : "Сохранить пароль"}
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>

      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onClose={handleNotificationClose}
        />
      )}
    </main>
  );
});
