import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { DeleteUserModal } from "./DeleteUserModal";

import type { IUser } from "@/entities/user";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  useDeleteUser: vi.fn(),
}));

vi.mock("@/entities/user", () => ({
  useDeleteUser: mocks.useDeleteUser,
}));

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const user = {
  id: 5,
  name: "Иван",
  surname: "Иванов",
  email: "ivan@example.com",
  role: "lab_assistant",
  is_active: true,
} as IUser;

describe("DeleteUserModal", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useDeleteUser.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: false,
    });
  });

  it("отображает заголовок и имя пользователя", () => {
    render(<DeleteUserModal user={user} onClose={onClose} />);

    expect(
      screen.getByRole("heading", { name: "Удаление пользователя" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Иван Иванов", { selector: "strong" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Это действие нельзя отменить\./),
    ).toBeInTheDocument();
  });

  it("отображает кнопки отмены и удаления", () => {
    render(<DeleteUserModal user={user} onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Удалить" })).toBeInTheDocument();
  });

  it("удаляет пользователя по нажатию на кнопку", () => {
    render(<DeleteUserModal user={user} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).toHaveBeenCalledWith(5, {
      onSuccess: onClose,
    });
  });

  it("передает правильный id пользователя при удалении", () => {
    const anotherUser = {
      ...user,
      id: 10,
      name: "Пётр",
      surname: "Петров",
    };

    render(<DeleteUserModal user={anotherUser} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      10,
      expect.objectContaining({
        onSuccess: onClose,
      }),
    );
  });

  it("показывает ошибку при неудачном удалении пользователя", () => {
    mocks.useDeleteUser.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: true,
    });

    render(<DeleteUserModal user={user} onClose={onClose} />);

    expect(
      screen.getByText("Не удалось удалить пользователя. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время удаления пользователя", () => {
    mocks.useDeleteUser.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(<DeleteUserModal user={user} onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Удаление..." })).toBeDisabled();
  });

  it("не запускает удаление, если мутация уже выполняется", () => {
    mocks.useDeleteUser.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(<DeleteUserModal user={user} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Удаление..." }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("закрывает модальное окно по кнопке отмены", () => {
    render(<DeleteUserModal user={user} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
