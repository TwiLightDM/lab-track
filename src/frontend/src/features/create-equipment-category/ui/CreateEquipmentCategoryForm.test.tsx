import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CreateEquipmentCategoryForm } from "./CreateEquipmentCategoryForm";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  reset: vi.fn(),
  useCreateEquipmentCategory: vi.fn(),
}));

vi.mock("@/entities/equipment-category", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/entities/equipment-category")>();

  return {
    ...actual,
    useCreateEquipmentCategory: mocks.useCreateEquipmentCategory,
  };
});

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe("CreateEquipmentCategoryForm", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useCreateEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
    });
  });

  it("отображает форму добавления категории", () => {
    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    expect(
      screen.getByRole("heading", {
        name: "Добавление категории",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Название")).toBeInTheDocument();
    expect(screen.getByLabelText("Описание")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Создать" })).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Отмена" })).toBeInTheDocument();
  });

  it("позволяет вводить название и описание категории", () => {
    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "Компьютеры" },
    });

    fireEvent.change(screen.getByLabelText("Описание"), {
      target: { value: "Компьютерное оборудование" },
    });

    expect(screen.getByLabelText("Название")).toHaveValue("Компьютеры");
    expect(screen.getByLabelText("Описание")).toHaveValue(
      "Компьютерное оборудование",
    );
  });

  it("создает категорию с введенными данными", () => {
    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "Компьютеры" },
    });

    fireEvent.change(screen.getByLabelText("Описание"), {
      target: { value: "Компьютерное оборудование" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    const [data, options] = mocks.mutate.mock.calls[0];

    expect(data).toEqual({
      name: "Компьютеры",
      description: "Компьютерное оборудование",
    });

    expect(options.onSuccess).toBe(onClose);
  });

  it("убирает пробелы в начале и конце названия и описания", () => {
    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "  Компьютеры  " },
    });

    fireEvent.change(screen.getByLabelText("Описание"), {
      target: { value: "  Компьютерное оборудование  " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        name: "Компьютеры",
        description: "Компьютерное оборудование",
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("не создает категорию, если название состоит из пробелов", () => {
    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "   " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("создает категорию с пустым описанием", () => {
    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Название"), {
      target: { value: "Компьютеры" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        name: "Компьютеры",
        description: "",
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("показывает ошибку при неудачном создании категории", () => {
    mocks.useCreateEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
      isError: true,
    });

    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    expect(
      screen.getByText("Произошла ошибка. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время создания категории", () => {
    mocks.useCreateEquipmentCategory.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
      isError: false,
    });

    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Создание..." })).toBeDisabled();

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();
  });

  it("закрывает форму по кнопке отмены", () => {
    render(<CreateEquipmentCategoryForm onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
