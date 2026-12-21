import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { UpdateEquipmentCategoryForm } from "./UpdateEquipmentCategoryForm";

import type { IEquipmentCategoryResponse } from "@/entities/equipment-category";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  reset: vi.fn(),
  useUpdateEquipmentCategory: vi.fn(),
}));

vi.mock("@/entities/equipment-category", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/entities/equipment-category")>();

  return {
    ...actual,
    useUpdateEquipmentCategory: mocks.useUpdateEquipmentCategory,
  };
});

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const category = {
  id: 5,
  name: "Компьютеры",
  description: "Компьютерная техника",
} as IEquipmentCategoryResponse;

describe("UpdateEquipmentCategoryForm", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useUpdateEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      reset: vi.fn(),
      isPending: false,
      isError: false,
    });
  });

  it("отображает заголовок и заполненные данные категории", () => {
    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    expect(
      screen.getByRole("heading", {
        name: "Редактирование категории",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Название")).toHaveValue("Компьютеры");
    expect(screen.getByLabelText("Описание")).toHaveValue(
      "Компьютерная техника",
    );
  });

  it("изменяет название категории", () => {
    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "Ноутбуки" },
    });

    expect(screen.getByLabelText("Название")).toHaveValue("Ноутбуки");
  });

  it("изменяет описание категории", () => {
    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    fireEvent.change(screen.getByLabelText("Описание"), {
      target: { value: "Портативные компьютеры" },
    });

    expect(screen.getByLabelText("Описание")).toHaveValue(
      "Портативные компьютеры",
    );
  });

  it("обновляет категорию с переданными данными", () => {
    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "Ноутбуки" },
    });

    fireEvent.change(screen.getByLabelText("Описание"), {
      target: { value: "Портативные компьютеры" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          name: "Ноутбуки",
          description: "Портативные компьютеры",
        },
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("удаляет пробелы в начале и конце полей перед отправкой", () => {
    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "  Ноутбуки  " },
    });

    fireEvent.change(screen.getByLabelText("Описание"), {
      target: { value: "  Портативные компьютеры  " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          name: "Ноутбуки",
          description: "Портативные компьютеры",
        },
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("не отправляет данные, если название состоит из пробелов", () => {
    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "   " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("отправляет пустое описание, если оно очищено", () => {
    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    fireEvent.change(screen.getByLabelText("Описание"), {
      target: { value: "   " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          name: "Компьютеры",
          description: "",
        },
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("показывает ошибку при неудачном обновлении категории", () => {
    mocks.useUpdateEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: true,
    });

    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    expect(
      screen.getByText("Произошла ошибка. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время обновления категории", () => {
    mocks.useUpdateEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Сохранение..." }),
    ).toBeDisabled();
  });

  it("не запускает обновление, если мутация уже выполняется", () => {
    mocks.useUpdateEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Сохранение..." }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("закрывает модальное окно по кнопке отмены", () => {
    render(
      <UpdateEquipmentCategoryForm category={category} onClose={onClose} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
