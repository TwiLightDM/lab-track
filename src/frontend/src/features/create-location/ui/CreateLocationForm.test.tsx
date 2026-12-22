import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  reset: vi.fn(),
  useCreateLocation: vi.fn(),
}));

vi.mock("@/entities/location", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/location")>();

  return {
    ...actual,
    useCreateLocation: mocks.useCreateLocation,
  };
});

vi.mock("@/shared/ui/Modal", () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import { CreateLocationForm } from "./CreateLocationForm";

describe("CreateLocationForm", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useCreateLocation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
    });
  });

  it("отображает форму добавления локации", () => {
    render(<CreateLocationForm onClose={onClose} />);

    expect(
      screen.getByRole("heading", {
        name: "Добавление локации",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Адрес")).toBeInTheDocument();
    expect(screen.getByLabelText("Номер кабинета")).toBeInTheDocument();
    expect(screen.getByLabelText("Локация активна")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Создать" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Отмена" })).toBeInTheDocument();
  });

  it("по умолчанию устанавливает локацию активной", () => {
    render(<CreateLocationForm onClose={onClose} />);

    expect(screen.getByLabelText("Локация активна")).toBeChecked();
  });

  it("позволяет вводить адрес и номер кабинета", () => {
    render(<CreateLocationForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "ул. Ленина" },
    });

    fireEvent.change(screen.getByLabelText("Номер кабинета"), {
      target: { value: "101" },
    });

    expect(screen.getByLabelText("Адрес")).toHaveValue("ул. Ленина");
    expect(screen.getByLabelText("Номер кабинета")).toHaveValue(101);
  });

  it("создает активную локацию с введенными данными", () => {
    render(<CreateLocationForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "  ул. Ленина  " },
    });

    fireEvent.change(screen.getByLabelText("Номер кабинета"), {
      target: { value: "101" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        address: "ул. Ленина",
        room: 101,
        is_active: true,
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("создает неактивную локацию", () => {
    render(<CreateLocationForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "ул. Мира" },
    });

    fireEvent.change(screen.getByLabelText("Номер кабинета"), {
      target: { value: "202" },
    });

    fireEvent.click(screen.getByLabelText("Локация активна"));

    expect(screen.getByLabelText("Локация активна")).not.toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).toHaveBeenCalledWith(
      {
        address: "ул. Мира",
        room: 202,
        is_active: false,
      },
      {
        onSuccess: onClose,
      },
    );
  });

  it("не создает локацию с пустым адресом", () => {
    render(<CreateLocationForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Номер кабинета"), {
      target: { value: "101" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("не создает локацию с пустым номером кабинета", () => {
    render(<CreateLocationForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "ул. Ленина" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("не создает локацию, если адрес состоит из пробелов", () => {
    render(<CreateLocationForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Адрес"), {
      target: { value: "   " },
    });

    fireEvent.change(screen.getByLabelText("Номер кабинета"), {
      target: { value: "101" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("показывает ошибку при неудачном создании локации", () => {
    mocks.useCreateLocation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: true,
    });

    render(<CreateLocationForm onClose={onClose} />);

    expect(
      screen.getByText("Произошла ошибка. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });

  it("блокирует кнопки во время создания локации", () => {
    mocks.useCreateLocation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: true,
      isError: false,
    });

    render(<CreateLocationForm onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Создание..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Отмена" })).toBeDisabled();
  });

  it("закрывает форму по кнопке отмены", () => {
    render(<CreateLocationForm onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
