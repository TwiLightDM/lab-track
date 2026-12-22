import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CreateEquipmentForm } from "./CreateEquipmentForm";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  reset: vi.fn(),
  useCreateEquipment: vi.fn(),
  useGetLocations: vi.fn(),
  useGetEquipmentCategories: vi.fn(),
}));

vi.mock("@/entities/equipment", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/equipment")>();

  return {
    ...actual,
    useCreateEquipment: mocks.useCreateEquipment,
  };
});

vi.mock("@/entities/location", () => ({
  useGetLocations: mocks.useGetLocations,
}));

vi.mock("@/entities/equipment-category", () => ({
  useGetEquipmentCategories: mocks.useGetEquipmentCategories,
}));

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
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
      value={value}
      aria-label={placeholder ?? "Состояние"}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{placeholder ?? "Выберите"}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ),
}));

const locations = {
  data: [
    {
      id: 1,
      address: "ул. Ленина",
      room: "101",
      is_active: true,
    },
    {
      id: 2,
      address: "ул. Мира",
      room: "202",
      is_active: false,
    },
  ],
};

const categories = {
  data: [
    { id: 1, name: "Компьютеры" },
    { id: 2, name: "Принтеры" },
  ],
};

const fillRequiredFields = () => {
  fireEvent.change(screen.getByLabelText("Название оборудования"), {
    target: { value: "Ноутбук" },
  });

  fireEvent.change(screen.getByLabelText("Описание"), {
    target: { value: "Рабочий ноутбук" },
  });

  fireEvent.change(screen.getByLabelText("Серийный номер"), {
    target: { value: "SN-123" },
  });
};

const selectCategoryAndLocation = () => {
  fireEvent.change(screen.getByLabelText("Выберите категорию"), {
    target: { value: "1" },
  });

  fireEvent.change(screen.getByLabelText("Выберите кабинет"), {
    target: { value: "1" },
  });
};

describe("CreateEquipmentForm", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useCreateEquipment.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
    });

    mocks.useGetLocations.mockReturnValue({
      data: locations,
      isLoading: false,
      isError: false,
    });

    mocks.useGetEquipmentCategories.mockReturnValue({
      data: categories,
      isLoading: false,
      isError: false,
    });
  });

  it("отображает форму добавления оборудования", () => {
    render(<CreateEquipmentForm onClose={onClose} />);

    expect(
      screen.getByRole("heading", {
        name: "Добавление оборудования",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Название оборудования")).toBeInTheDocument();
    expect(screen.getByLabelText("Описание")).toBeInTheDocument();
    expect(screen.getByLabelText("Серийный номер")).toBeInTheDocument();
    expect(screen.getByLabelText("Выберите категорию")).toBeInTheDocument();
    expect(screen.getByLabelText("Выберите кабинет")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Фотография оборудования"),
    ).toBeInTheDocument();
  });

  it("показывает только активные кабинеты", () => {
    render(<CreateEquipmentForm onClose={onClose} />);

    expect(
      screen.getByRole("option", {
        name: "ул. Ленина, каб. 101",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("option", {
        name: "ул. Мира, каб. 202",
      }),
    ).not.toBeInTheDocument();
  });

  it("показывает сообщение об ошибке загрузки данных", () => {
    mocks.useGetLocations.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    });

    render(<CreateEquipmentForm onClose={onClose} />);

    expect(
      screen.getByText("Не удалось загрузить категории или кабинеты."),
    ).toBeInTheDocument();
  });

  it("показывает состояние загрузки категорий и кабинетов", () => {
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

    render(<CreateEquipmentForm onClose={onClose} />);

    expect(screen.getByLabelText("Загрузка категорий...")).toBeInTheDocument();

    expect(screen.getByLabelText("Загрузка кабинетов...")).toBeInTheDocument();
  });

  it("не создает оборудование без выбранной категории", () => {
    render(<CreateEquipmentForm onClose={onClose} />);

    fillRequiredFields();

    fireEvent.click(screen.getByRole("button", { name: "Добавить" }));

    expect(
      screen.getByText("Выберите категорию оборудования."),
    ).toBeInTheDocument();

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("не создает оборудование без выбранного кабинета", () => {
    render(<CreateEquipmentForm onClose={onClose} />);

    fillRequiredFields();

    fireEvent.change(screen.getByLabelText("Выберите категорию"), {
      target: { value: "1" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Добавить" }));

    expect(screen.getByText("Выберите кабинет.")).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("создает оборудование без фотографии", () => {
    render(<CreateEquipmentForm onClose={onClose} />);

    fillRequiredFields();
    selectCategoryAndLocation();

    fireEvent.click(screen.getByRole("button", { name: "Добавить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    const [data, options] = mocks.mutate.mock.calls[0];

    expect(data).toEqual({
      name: "Ноутбук",
      description: "Рабочий ноутбук",
      category_id: 1,
      location_id: 1,
      serial_number: "SN-123",
      state: "idle",
    });

    expect(options.onSuccess).toBe(onClose);
  });

  it("создает оборудование с фотографией через FormData", () => {
    render(<CreateEquipmentForm onClose={onClose} />);

    fillRequiredFields();
    selectCategoryAndLocation();

    const file = new File(["image"], "equipment.png", {
      type: "image/png",
    });

    fireEvent.change(screen.getByLabelText("Фотография оборудования"), {
      target: { files: [file] },
    });

    expect(screen.getByText("Выбран файл: equipment.png")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Добавить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    const [data, options] = mocks.mutate.mock.calls[0];

    expect(data).toBeInstanceOf(FormData);
    expect(data.get("name")).toBe("Ноутбук");
    expect(data.get("description")).toBe("Рабочий ноутбук");
    expect(data.get("category_id")).toBe("1");
    expect(data.get("location_id")).toBe("1");
    expect(data.get("serial_number")).toBe("SN-123");
    expect(data.get("state")).toBe("idle");
    expect(data.get("image")).toBe(file);

    expect(options.onSuccess).toBe(onClose);
  });

  it("показывает ошибку создания оборудования", () => {
    mocks.useCreateEquipment.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: true,
    });

    render(<CreateEquipmentForm onClose={onClose} />);

    expect(
      screen.getByText("Произошла ошибка. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время создания оборудования", () => {
    mocks.useCreateEquipment.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: true,
      isError: false,
    });

    render(<CreateEquipmentForm onClose={onClose} />);

    expect(
      screen.getByRole("button", { name: "Сохранение..." }),
    ).toBeDisabled();

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();
  });

  it("закрывает форму по кнопке отмены", () => {
    render(<CreateEquipmentForm onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
