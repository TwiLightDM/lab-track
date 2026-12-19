import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DeleteEquipmentModal } from "./DeleteEquipmentModal";

import type { IEquipmentResponse } from "@/entities/equipment";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  useDeleteEquipment: vi.fn(),
}));

vi.mock("@/entities/equipment", () => ({
  useDeleteEquipment: mocks.useDeleteEquipment,
}));

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const equipment = {
  id: 15,
  name: "Ноутбук Lenovo",
} as IEquipmentResponse;

describe("DeleteEquipmentModal", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useDeleteEquipment.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: false,
    });
  });

  it("отображает заголовок и название оборудования", () => {
    render(<DeleteEquipmentModal equipment={equipment} onClose={onClose} />);

    expect(
      screen.getByRole("heading", {
        name: "Удаление оборудования",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /Вы действительно хотите удалить оборудование «Ноутбук Lenovo»/,
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Это действие нельзя отменить\./),
    ).toBeInTheDocument();
  });

  it("отображает кнопки отмены и удаления", () => {
    render(<DeleteEquipmentModal equipment={equipment} onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Удалить" })).toBeInTheDocument();
  });

  it("удаляет оборудование по нажатию на кнопку", () => {
    render(<DeleteEquipmentModal equipment={equipment} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    expect(mocks.mutate).toHaveBeenCalledWith(15, {
      onSuccess: onClose,
    });
  });

  it("передает правильный id оборудования при удалении", () => {
    const anotherEquipment = {
      id: 25,
      name: "Принтер HP",
    } as IEquipmentResponse;

    render(
      <DeleteEquipmentModal equipment={anotherEquipment} onClose={onClose} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      25,
      expect.objectContaining({
        onSuccess: onClose,
      }),
    );
  });

  it("показывает ошибку при неудачном удалении оборудования", () => {
    mocks.useDeleteEquipment.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: true,
    });

    render(<DeleteEquipmentModal equipment={equipment} onClose={onClose} />);

    expect(
      screen.getByText("Не удалось удалить оборудование. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время удаления оборудования", () => {
    mocks.useDeleteEquipment.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(<DeleteEquipmentModal equipment={equipment} onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();

    expect(screen.getByRole("button", { name: "Удаление..." })).toBeDisabled();
  });

  it("не запускает удаление, если мутация выполняется", () => {
    mocks.useDeleteEquipment.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(<DeleteEquipmentModal equipment={equipment} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Удаление..." }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("закрывает модальное окно по кнопке отмены", () => {
    render(<DeleteEquipmentModal equipment={equipment} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
