import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import type { IEquipmentResponse } from "@/entities/equipment";

const mocks = vi.hoisted(() => ({
  useUpdateEquipment: vi.fn(),
  mutate: vi.fn(),
  reset: vi.fn(),
  useGetLocations: vi.fn(),
  useGetEquipmentCategories: vi.fn(),
}));

vi.mock("@/entities/equipment", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/equipment")>();

  return {
    ...actual,
    useUpdateEquipment: mocks.useUpdateEquipment,
  };
});

vi.mock("@/entities/location", () => ({
  useGetLocations: mocks.useGetLocations,
}));

vi.mock("@/entities/equipment-category", () => ({
  useGetEquipmentCategories: mocks.useGetEquipmentCategories,
}));

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/shared/ui/Dropdown", () => ({
  Dropdown: ({
    value,
    options,
    placeholder,
    onChange,
  }: {
    value: string;
    options: { value: string; label: string }[];
    placeholder?: string;
    onChange: (value: string) => void;
  }) => (
    <select
      aria-label={placeholder || "Состояние"}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ),
}));

import { UpdateEquipmentForm } from "./UpdateEquipmentForm";

const equipment = {
  id: 5,
  name: "Ноутбук Lenovo",
  description: "Рабочий ноутбук",
  category_id: 2,
  location_id: 3,
  serial_number: "SN12345",
  state: "idle",
  image_url: "https://example.com/image.jpg",
} as IEquipmentResponse;

const locationsResponse = {
  data: [
    {
      id: 3,
      address: "ул. Ленина",
      room: 101,
      is_active: true,
    },
    {
      id: 4,
      address: "ул. Мира",
      room: 205,
      is_active: false,
    },
  ],
};

const categoriesResponse = {
  data: [
    {
      id: 2,
      name: "Компьютеры",
      description: "Компьютерная техника",
    },
    {
      id: 6,
      name: "Принтеры",
      description: "Печатающие устройства",
    },
  ],
};

describe("UpdateEquipmentForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useUpdateEquipment.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
    });

    mocks.useGetLocations.mockReturnValue({
      data: locationsResponse,
      isLoading: false,
      isError: false,
    });

    mocks.useGetEquipmentCategories.mockReturnValue({
      data: categoriesResponse,
      isLoading: false,
      isError: false,
    });
  });

  it("отображает заголовок и заполненные данные оборудования", () => {
    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(screen.getByText("Редактирование оборудования")).toBeInTheDocument();

    expect(screen.getByDisplayValue("Ноутбук Lenovo")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Рабочий ноутбук")).toBeInTheDocument();
    expect(screen.getByDisplayValue("SN12345")).toBeInTheDocument();
  });

  it("отображает категории и кабинеты", () => {
    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(screen.getByText("Компьютеры")).toBeInTheDocument();
    expect(screen.getByText("Принтеры")).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "ул. Ленина, каб. 101" }),
    ).toBeInTheDocument();
  });

  it("не отображает неактивные кабинеты", () => {
    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(
      screen.queryByRole("option", { name: "ул. Мира, каб. 205" }),
    ).not.toBeInTheDocument();
  });

  it("отображает состояние оборудования", () => {
    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(screen.getByRole("combobox", { name: "Состояние" })).toHaveValue(
      "idle",
    );

    expect(
      screen.getByRole("option", { name: "Свободно" }),
    ).toBeInTheDocument();
  });

  it("показывает сообщение о сохранении текущей фотографии", () => {
    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(
      screen.getByText("Текущая фотография сохранится, если не выбрать новую."),
    ).toBeInTheDocument();
  });

  it("изменяет данные оборудования", () => {
    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    fireEvent.change(screen.getByDisplayValue("Ноутбук Lenovo"), {
      target: { value: "Ноутбук ASUS" },
    });

    fireEvent.change(screen.getByDisplayValue("Рабочий ноутбук"), {
      target: { value: "Обновленное описание" },
    });

    fireEvent.change(screen.getByDisplayValue("SN12345"), {
      target: { value: "SN54321" },
    });

    expect(screen.getByDisplayValue("Ноутбук ASUS")).toBeInTheDocument();
    expect(
      screen.getByDisplayValue("Обновленное описание"),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue("SN54321")).toBeInTheDocument();
  });

  it("обновляет оборудование без новой фотографии", () => {
    const onClose = vi.fn();

    render(<UpdateEquipmentForm equipment={equipment} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          name: "Ноутбук Lenovo",
          description: "Рабочий ноутбук",
          category_id: 2,
          location_id: 3,
          serial_number: "SN12345",
          state: "idle",
        },
      },
      { onSuccess: onClose },
    );
  });

  it("обновляет категорию и кабинет", () => {
    const onClose = vi.fn();

    render(<UpdateEquipmentForm equipment={equipment} onClose={onClose} />);

    fireEvent.change(
      screen.getByRole("combobox", { name: "Выберите категорию" }),
      { target: { value: "6" } },
    );

    fireEvent.change(
      screen.getByRole("combobox", { name: "Выберите кабинет" }),
      { target: { value: "3" } },
    );

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 5,
        data: expect.objectContaining({
          category_id: 6,
          location_id: 3,
        }),
      }),
      { onSuccess: onClose },
    );
  });

  it("показывает ошибку, если категория не выбрана", () => {
    render(
      <UpdateEquipmentForm
        equipment={{ ...equipment, category_id: 0 }}
        onClose={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(
      screen.getByText("Выберите категорию оборудования."),
    ).toBeInTheDocument();

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("показывает ошибку, если кабинет не выбран", () => {
    render(
      <UpdateEquipmentForm
        equipment={{ ...equipment, location_id: 0 }}
        onClose={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(screen.getByText("Выберите кабинет.")).toBeInTheDocument();

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("отображает выбранную новую фотографию", () => {
    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    const file = new File(["image"], "photo.png", {
      type: "image/png",
    });

    const fileInput = screen.getByLabelText(
      "Фотография оборудования",
    ) as HTMLInputElement;

    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    expect(screen.getByText("Выбран файл: photo.png")).toBeInTheDocument();

    expect(
      screen.queryByText(
        "Текущая фотография сохранится, если не выбрать новую.",
      ),
    ).not.toBeInTheDocument();
  });

  it("отправляет FormData при выборе новой фотографии", () => {
    const onClose = vi.fn();

    render(<UpdateEquipmentForm equipment={equipment} onClose={onClose} />);

    const file = new File(["image"], "photo.png", {
      type: "image/png",
    });

    const fileInput = screen.getByLabelText(
      "Фотография оборудования",
    ) as HTMLInputElement;

    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    const [payload, options] = mocks.mutate.mock.calls[0];

    expect(payload.id).toBe(5);
    expect(payload.data).toBeInstanceOf(FormData);
    expect(payload.data.get("name")).toBe("Ноутбук Lenovo");
    expect(payload.data.get("description")).toBe("Рабочий ноутбук");
    expect(payload.data.get("category_id")).toBe("2");
    expect(payload.data.get("location_id")).toBe("3");
    expect(payload.data.get("serial_number")).toBe("SN12345");
    expect(payload.data.get("state")).toBe("idle");
    expect(payload.data.get("image")).toBe(file);
    expect(options).toEqual({ onSuccess: onClose });
  });

  it("показывает ошибку загрузки категорий и кабинетов", () => {
    mocks.useGetEquipmentCategories.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    });

    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(
      screen.getByText("Не удалось загрузить категории или кабинеты."),
    ).toBeInTheDocument();
  });

  it("отображает состояние загрузки категорий и кабинетов", () => {
    mocks.useGetLocations.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });

    mocks.useGetEquipmentCategories.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });

    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(
      screen.getByRole("combobox", { name: "Загрузка категорий..." }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("combobox", { name: "Загрузка кабинетов..." }),
    ).toBeInTheDocument();
  });

  it("показывает ошибку при неудачном обновлении оборудования", () => {
    mocks.useUpdateEquipment.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: true,
    });

    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(
      screen.getByText("Произошла ошибка. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время обновления оборудования", () => {
    mocks.useUpdateEquipment.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: true,
      isError: false,
    });

    render(<UpdateEquipmentForm equipment={equipment} onClose={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Сохранение..." }),
    ).toBeDisabled();
  });

  it("закрывает модальное окно по кнопке отмены", () => {
    const onClose = vi.fn();

    render(<UpdateEquipmentForm equipment={equipment} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
