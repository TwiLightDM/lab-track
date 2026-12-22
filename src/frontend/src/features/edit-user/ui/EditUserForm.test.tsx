import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { EditUserForm } from "./EditUserForm";

import type { IUser } from "@/entities/user";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  reset: vi.fn(),
  useUpdateUser: vi.fn(),
}));

vi.mock("@/entities/user", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/user")>();

  return {
    ...actual,
    useUpdateUser: mocks.useUpdateUser,
  };
});

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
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

const user = {
  id: 5,
  name: "Иван",
  surname: "Иванов",
  email: "ivan@example.com",
  role: "lab_assistant",
  is_active: true,
} as IUser;

describe("EditUserForm", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useUpdateUser.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
    });
  });

  it("отображает заголовок и заполненные данные пользователя", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    expect(
      screen.getByRole("heading", {
        name: "Редактирование пользователя",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Имя")).toHaveValue("Иван");
    expect(screen.getByLabelText("Фамилия")).toHaveValue("Иванов");
    expect(screen.getByLabelText("Email")).toHaveValue("ivan@example.com");
    expect(screen.getByLabelText("Роль")).toHaveValue("lab_assistant");
  });

  it("отображает поле нового пароля пустым", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    expect(
      screen.getByPlaceholderText("Оставьте пустым, чтобы не менять"),
    ).toHaveValue("");
  });

  it("изменяет имя пользователя", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Имя"), {
      target: { value: "Пётр" },
    });

    expect(screen.getByLabelText("Имя")).toHaveValue("Пётр");
  });

  it("изменяет роль пользователя", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Роль"), {
      target: { value: "lab_manager" },
    });

    expect(screen.getByLabelText("Роль")).toHaveValue("lab_manager");
  });

  it("отправляет только изменённые данные пользователя", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Имя"), {
      target: { value: "Пётр" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          name: "Пётр",
        },
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("отправляет несколько изменённых полей", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Имя"), {
      target: { value: "Пётр" },
    });

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "petr@example.com" },
    });

    fireEvent.change(screen.getByLabelText("Роль"), {
      target: { value: "lab_manager" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          name: "Пётр",
          email: "petr@example.com",
          role: "lab_manager",
        },
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("добавляет новый пароль к изменённым данным", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    fireEvent.change(
      screen.getByPlaceholderText("Оставьте пустым, чтобы не менять"),
      {
        target: { value: "newPassword123" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          password: "newPassword123",
        },
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("закрывает модальное окно, если данные не изменились", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("показывает пароль при нажатии на кнопку", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    const passwordInput = screen.getByPlaceholderText(
      "Оставьте пустым, чтобы не менять",
    );

    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: "Показать пароль" }));

    expect(passwordInput).toHaveAttribute("type", "text");
    expect(
      screen.getByRole("button", { name: "Скрыть пароль" }),
    ).toBeInTheDocument();
  });

  it("скрывает пароль при повторном нажатии на кнопку", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    const passwordInput = screen.getByPlaceholderText(
      "Оставьте пустым, чтобы не менять",
    );

    fireEvent.click(screen.getByRole("button", { name: "Показать пароль" }));
    fireEvent.click(screen.getByRole("button", { name: "Скрыть пароль" }));

    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("показывает ошибку при неудачном сохранении", () => {
    mocks.useUpdateUser.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: true,
    });

    render(<EditUserForm user={user} onClose={onClose} />);

    expect(
      screen.getByText("Произошла ошибка. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время сохранения", () => {
    mocks.useUpdateUser.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: true,
      isError: false,
    });

    render(<EditUserForm user={user} onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Сохранение..." }),
    ).toBeDisabled();
  });

  it("закрывает модальное окно по кнопке отмены", () => {
    render(<EditUserForm user={user} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
