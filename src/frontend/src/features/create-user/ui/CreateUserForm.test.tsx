import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CreateUserForm } from "./CreateUserForm";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  reset: vi.fn(),
  useCreateUser: vi.fn(),
}));

vi.mock("@/entities/user", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/user")>();

  return {
    ...actual,
    useCreateUser: mocks.useCreateUser,
  };
});

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/shared/ui/Dropdown", () => ({
  Dropdown: ({
    value,
    options,
    onChange,
  }: {
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
  }) => (
    <select
      aria-label="Роль"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ),
}));

vi.mock("@/shared/ui/Button", () => ({
  default: ({
    children,
    type,
    onClick,
    disabled,
    loading,
    variant,
  }: {
    children: React.ReactNode;
    type?: "button" | "submit";
    onClick?: () => void;
    disabled?: boolean;
    loading?: boolean;
    variant?: string;
  }) => (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      data-variant={variant}
    >
      {children}
    </button>
  ),
}));

describe("CreateUserForm", () => {
  const onSuccess = vi.fn();
  const onCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useCreateUser.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
    });
  });

  it("отображает форму создания пользователя", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    expect(
      screen.getByRole("heading", {
        name: "Создание пользователя",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Имя")).toBeInTheDocument();
    expect(screen.getByLabelText("Фамилия")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Пароль")).toBeInTheDocument();
    expect(screen.getByLabelText("Роль")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Создать" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Отмена" })).toBeInTheDocument();
  });

  it("устанавливает роль лаборанта по умолчанию", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    expect(screen.getByLabelText("Роль")).toHaveValue("lab_assistant");
  });

  it("позволяет вводить данные пользователя", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    fireEvent.change(screen.getByLabelText("Имя"), {
      target: { value: "Иван" },
    });

    fireEvent.change(screen.getByLabelText("Фамилия"), {
      target: { value: "Иванов" },
    });

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ivan@example.com" },
    });

    fireEvent.change(screen.getByLabelText("Пароль"), {
      target: { value: "password123" },
    });

    expect(screen.getByLabelText("Имя")).toHaveValue("Иван");
    expect(screen.getByLabelText("Фамилия")).toHaveValue("Иванов");
    expect(screen.getByLabelText("Email")).toHaveValue("ivan@example.com");
    expect(screen.getByLabelText("Пароль")).toHaveValue("password123");
  });

  it("позволяет изменить роль пользователя", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    fireEvent.change(screen.getByLabelText("Роль"), {
      target: { value: "lab_manager" },
    });

    expect(screen.getByLabelText("Роль")).toHaveValue("lab_manager");
  });

  it("создает пользователя с введенными данными", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    fireEvent.change(screen.getByLabelText("Имя"), {
      target: { value: "Иван" },
    });

    fireEvent.change(screen.getByLabelText("Фамилия"), {
      target: { value: "Иванов" },
    });

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ivan@example.com" },
    });

    fireEvent.change(screen.getByLabelText("Пароль"), {
      target: { value: "password123" },
    });

    fireEvent.change(screen.getByLabelText("Роль"), {
      target: { value: "lab_manager" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        name: "Иван",
        surname: "Иванов",
        email: "ivan@example.com",
        password: "password123",
        role: "lab_manager",
      },
      {
        onSuccess,
      },
    );
  });

  it("изначально скрывает пароль", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    const passwordInput = screen.getByLabelText("Пароль");

    expect(passwordInput).toHaveAttribute("type", "password");

    expect(
      screen.getByRole("button", { name: "Показать пароль" }),
    ).toBeInTheDocument();
  });

  it("показывает пароль при нажатии на кнопку", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole("button", { name: "Показать пароль" }));

    expect(screen.getByLabelText("Пароль")).toHaveAttribute("type", "text");

    expect(
      screen.getByRole("button", { name: "Скрыть пароль" }),
    ).toBeInTheDocument();
  });

  it("скрывает пароль повторно при нажатии на кнопку", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole("button", { name: "Показать пароль" }));
    fireEvent.click(screen.getByRole("button", { name: "Скрыть пароль" }));

    expect(screen.getByLabelText("Пароль")).toHaveAttribute("type", "password");
  });

  it("показывает ошибку при неудачном создании пользователя", () => {
    mocks.useCreateUser.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: true,
    });

    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    expect(
      screen.getByText("Произошла ошибка. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопку отмены во время создания пользователя", () => {
    mocks.useCreateUser.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: true,
      isError: false,
    });

    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Создать" })).toBeDisabled();
  });

  it("закрывает форму по кнопке отмены", () => {
    render(<CreateUserForm onSuccess={onSuccess} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
