import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { DeleteLocationModal } from "./DeleteLocationModal";

import type { ILocationResponse } from "@/entities/location";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  useDeleteLocation: vi.fn(),
}));

vi.mock("@/entities/location", () => ({
  useDeleteLocation: mocks.useDeleteLocation,
}));

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const location = {
  id: 5,
  address: "ул. Ленина",
  room: 101,
} as ILocationResponse;

describe("DeleteLocationModal", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useDeleteLocation.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: false,
    });
  });

  it("отображает заголовок и информацию о локации", () => {
    render(<DeleteLocationModal location={location} onClose={onClose} />);

    expect(
      screen.getByRole("heading", { name: "Удаление локации" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Вы действительно хотите удалить локацию «ул. Ленина, каб. 101»?",
      ),
    ).toBeInTheDocument();
  });

  it("отображает кнопки отмены и удаления", () => {
    render(<DeleteLocationModal location={location} onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Удалить" })).toBeInTheDocument();
  });

  it("удаляет локацию по нажатию на кнопку", () => {
    render(<DeleteLocationModal location={location} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).toHaveBeenCalledWith(5, {
      onSuccess: onClose,
    });
  });

  it("передает правильный id локации при удалении", () => {
    const anotherLocation = {
      id: 10,
      address: "ул. Мира",
      room: 205,
    } as ILocationResponse;

    render(
      <DeleteLocationModal location={anotherLocation} onClose={onClose} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      10,
      expect.objectContaining({
        onSuccess: onClose,
      }),
    );
  });

  it("показывает ошибку при неудачном удалении локации", () => {
    mocks.useDeleteLocation.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: true,
    });

    render(<DeleteLocationModal location={location} onClose={onClose} />);

    expect(
      screen.getByText(
        "Не удалось удалить локацию. Возможно, она используется оборудованием.",
      ),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время удаления локации", () => {
    mocks.useDeleteLocation.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(<DeleteLocationModal location={location} onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Удаление..." })).toBeDisabled();
  });

  it("не запускает удаление, если мутация уже выполняется", () => {
    mocks.useDeleteLocation.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(<DeleteLocationModal location={location} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Удаление..." }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("закрывает модальное окно по кнопке отмены", () => {
    render(<DeleteLocationModal location={location} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
