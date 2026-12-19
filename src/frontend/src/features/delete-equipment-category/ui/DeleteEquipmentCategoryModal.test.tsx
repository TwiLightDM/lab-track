import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import type { IEquipmentCategoryResponse } from "@/entities/equipment-category";

const mocks = vi.hoisted(() => ({
  useDeleteEquipmentCategory: vi.fn(),
  mutate: vi.fn(),
}));

vi.mock("@/entities/equipment-category", () => ({
  useDeleteEquipmentCategory: mocks.useDeleteEquipmentCategory,
}));

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import { DeleteEquipmentCategoryModal } from "./DeleteEquipmentCategoryModal";

const category = {
  id: 5,
  name: "Компьютеры",
  description: "Компьютерная техника",
} as IEquipmentCategoryResponse;

describe("DeleteEquipmentCategoryModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useDeleteEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: false,
    });
  });

  it("отображает заголовок и информацию о категории", () => {
    render(
      <DeleteEquipmentCategoryModal category={category} onClose={vi.fn()} />,
    );

    expect(screen.getByText("Удаление категории")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Вы действительно хотите удалить категорию «Компьютеры»?",
      ),
    ).toBeInTheDocument();
  });

  it("отображает кнопки отмены и удаления", () => {
    render(
      <DeleteEquipmentCategoryModal category={category} onClose={vi.fn()} />,
    );

    expect(screen.getByRole("button", { name: "Отмена" })).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Удалить" })).toBeInTheDocument();
  });

  it("удаляет категорию по нажатию на кнопку", () => {
    const onClose = vi.fn();

    render(
      <DeleteEquipmentCategoryModal category={category} onClose={onClose} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(5, {
      onSuccess: onClose,
    });
  });

  it("передает правильный id категории при удалении", () => {
    const anotherCategory = {
      ...category,
      id: 12,
      name: "Принтеры",
    };

    render(
      <DeleteEquipmentCategoryModal
        category={anotherCategory}
        onClose={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      12,
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    );
  });

  it("показывает ошибку при неудачном удалении категории", () => {
    mocks.useDeleteEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: true,
    });

    render(
      <DeleteEquipmentCategoryModal category={category} onClose={vi.fn()} />,
    );

    expect(
      screen.getByText(
        /Не удалось удалить категорию\. Возможно, она используется оборудованием\./,
      ),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время удаления категории", () => {
    mocks.useDeleteEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(
      <DeleteEquipmentCategoryModal category={category} onClose={vi.fn()} />,
    );

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();

    expect(screen.getByRole("button", { name: "Удаление..." })).toBeDisabled();
  });

  it("не запускает удаление, если мутация уже выполняется", () => {
    mocks.useDeleteEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(
      <DeleteEquipmentCategoryModal category={category} onClose={vi.fn()} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Удаление..." }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("закрывает модальное окно по кнопке отмены", () => {
    const onClose = vi.fn();

    render(
      <DeleteEquipmentCategoryModal category={category} onClose={onClose} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
