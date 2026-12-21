import { Dropdown } from "@/shared/ui/Dropdown";

interface UserFormFieldsProps {
  className: string;
  name: string;
  surname: string;
  email: string;
  role: string;
  password: string;
  passwordLabel: string;
  roleOptions: {
    value: string;
    label: string;
  }[];
  isPasswordVisible: boolean;
  isPasswordRequired?: boolean;
  passwordPlaceholder?: string;
  onNameChange: (value: string) => void;
  onSurnameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onPasswordVisibilityChange: () => void;
}

export const UserFormFields = ({
  className,
  name,
  surname,
  email,
  role,
  password,
  passwordLabel,
  roleOptions,
  isPasswordVisible,
  isPasswordRequired = false,
  passwordPlaceholder,
  onNameChange,
  onSurnameChange,
  onEmailChange,
  onRoleChange,
  onPasswordChange,
  onPasswordVisibilityChange,
}: UserFormFieldsProps) => {
  return (
    <div className={`${className}__Fields`}>
      <label className={`${className}__Field`}>
        <span>Имя</span>
        <input
          type="text"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          required
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Фамилия</span>
        <input
          type="text"
          value={surname}
          onChange={(event) => onSurnameChange(event.target.value)}
          required
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Email</span>
        <input
          type="email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          required
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Роль</span>
        <Dropdown value={role} options={roleOptions} onChange={onRoleChange} />
      </label>

      <label className={`${className}__Field`}>
        <span>{passwordLabel}</span>

        <div className={`${className}__PasswordWrapper`}>
          <input
            type={isPasswordVisible ? "text" : "password"}
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            required={isPasswordRequired}
            placeholder={passwordPlaceholder}
          />

          <button
            className={`${className}__PasswordToggle`}
            type="button"
            onClick={onPasswordVisibilityChange}
            aria-label={isPasswordVisible ? "Скрыть пароль" : "Показать пароль"}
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
  );
};
