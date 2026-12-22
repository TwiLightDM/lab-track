import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import type { ILocationResponse } from "@/entities/location";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  reset: vi.fn(),
  useUpdateLocation: vi.fn(),
}));

vi.mock("@/entities/location", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/location")>();

  return {
    ...actual,
    useUpdateLocation: mocks.useUpdateLocation,
  };
});

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import { UpdateLocationForm } from "./UpdateLocationForm";

const location = {
  id: 5,
  address: "ул. Ленина",
  room: 101,
  is_active: true,
} as ILocationResponse;

describe("UpdateLocationForm", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useUpdateLocation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
    });
  });

  it("отображает заголовок и заполненные данные локации", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    expect(
      screen.getByRole("heading", {
        name: "Редактирование локации",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Адрес")).toHaveValue("ул. Ленина");
    expect(screen.getByLabelText("Номер кабинета")).toHaveValue(101);
    expect(screen.getByLabelText("Локация активна")).toBeChecked();
  });

  it("изменяет адрес локации", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "ул. Мира" },
    });

    expect(screen.getByLabelText("Адрес")).toHaveValue("ул. Мира");
  });

  it("изменяет номер кабинета", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Номер кабинета"), {
      target: { value: "205" },
    });

    expect(screen.getByLabelText("Номер кабинета")).toHaveValue(205);
  });

  it("переключает активность локации", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    const checkbox = screen.getByLabelText("Локация активна");

    fireEvent.click(checkbox);

    expect(checkbox).not.toBeChecked();
  });

  it("обновляет локацию с переданными данными", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "ул. Мира" },
    });

    fireEvent.change(screen.getByLabelText("Номер кабинета"), {
      target: { value: "205" },
    });

    fireEvent.click(screen.getByLabelText("Локация активна"));

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          address: "ул. Мира",
          room: 205,
          is_active: false,
        },
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("удаляет пробелы в начале и конце адреса перед отправкой", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "  ул. Мира  " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        id: 5,
        data: {
          address: "ул. Мира",
          room: 101,
          is_active: true,
        },
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("не отправляет данные, если адрес состоит из пробелов", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "   " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("не отправляет данные, если номер кабинета пустой", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Номер кабинета"), {
      target: { value: "" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("показывает ошибку при неудачном обновлении локации", () => {
    mocks.useUpdateLocation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: true,
    });

    render(<UpdateLocationForm location={location} onClose={onClose} />);

    expect(
      screen.getByText("Произошла ошибка. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время обновления локации", () => {
    mocks.useUpdateLocation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: true,
      isError: false,
    });

    render(<UpdateLocationForm location={location} onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Сохранение..." }),
    ).toBeDisabled();
  });

  it("не запускает обновление, если мутация уже выполняется", () => {
    mocks.useUpdateLocation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: true,
      isError: false,
    });

    render(<UpdateLocationForm location={location} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Сохранение..." }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("закрывает модальное окно по кнопке отмены", () => {
    render(<UpdateLocationForm location={location} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
