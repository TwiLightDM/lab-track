import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { Outlet } from "react-router-dom";

import AppRouter from "./AppRouter";
import { useAuth } from "@/entities/user/hook/useAuth";
import type { IUser, UserRole } from "@/entities/user";

vi.mock("@/entities/user/hook/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/screens/LoginPage", () => ({
  default: () => <div>Страница входа</div>,
}));

vi.mock("@/screens/ProfilePage", () => ({
  ProfilePage: () => <div>Страница профиля</div>,
}));

vi.mock("@/screens/EquipmentPage", () => ({
  EquipmentPage: () => <div>Страница оборудования</div>,
}));

vi.mock("@/screens/EquipmentDetailsPage", () => ({
  EquipmentDetailPage: () => <div>Карточка оборудования</div>,
}));

vi.mock("@/screens/ManagementPage", () => ({
  ManagementPage: () => (
    <>
      <div>Управление</div>
      <Outlet />
    </>
  ),
}));

vi.mock("@/widgets/ManagementSections", () => ({
  UsersContent: () => <div>Пользователи</div>,
  EquipmentContent: () => <div>Оборудование в управлении</div>,
  LocationsContent: () => <div>Кабинеты</div>,
  CategoriesContent: () => <div>Категории</div>,
}));

vi.mock("@/app/layouts/ProtectedLayout", () => ({
  ProtectedLayout: () => <Outlet />,
}));

const renderAppRouter = (initialPath: string) => {
  window.history.pushState({}, "", initialPath);

  return render(<AppRouter />);
};

const createUser = (role: UserRole): IUser => ({
  id: 1,
  name: "Иван",
  surname: "Иванов",
  email: "ivan@example.com",
  role,
  is_active: true,
});

const mockAuth = (role: UserRole | null = null, isAuthenticated = true) => {
  vi.mocked(useAuth).mockReturnValue({
    user: role ? createUser(role) : null,
    isLoading: false,
    isAuthenticated,
    refetchUser: vi.fn(),
    logout: vi.fn(),
  });
};

describe("AppRouter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("отображает страницу входа", () => {
    mockAuth(null, false);

    renderAppRouter("/login");

    expect(screen.getByText("Страница входа")).toBeInTheDocument();
  });

  it("перенаправляет неавторизованного пользователя на вход", async () => {
    mockAuth(null, false);

    renderAppRouter("/profile");

    expect(await screen.findByText("Страница входа")).toBeInTheDocument();
  });

  it("отображает профиль авторизованного пользователя", () => {
    mockAuth("admin");

    renderAppRouter("/profile");

    expect(screen.getByText("Страница профиля")).toBeInTheDocument();
  });

  it.each(["lab_assistant", "lab_manager", "repairman"] as UserRole[])(
    "отображает оборудование для роли %s",
    (role) => {
      mockAuth(role);

      renderAppRouter("/equipment");

      expect(screen.getByText("Страница оборудования")).toBeInTheDocument();
    },
  );

  it.each(["lab_assistant", "lab_manager", "repairman"] as UserRole[])(
    "отображает карточку оборудования для роли %s",
    (role) => {
      mockAuth(role);

      renderAppRouter("/equipment/1");

      expect(screen.getByText("Карточка оборудования")).toBeInTheDocument();
    },
  );

  it("отображает пользователей для администратора", () => {
    mockAuth("admin");

    renderAppRouter("/management/users");

    expect(screen.getByText("Пользователи")).toBeInTheDocument();
  });

  it.each(["lab_assistant", "lab_manager"] as UserRole[])(
    "отображает оборудование в управлении для роли %s",
    (role) => {
      mockAuth(role);

      renderAppRouter("/management/equipment");

      expect(screen.getByText("Оборудование в управлении")).toBeInTheDocument();
    },
  );

  it.each(["lab_assistant", "lab_manager"] as UserRole[])(
    "отображает кабинеты для роли %s",
    (role) => {
      mockAuth(role);

      renderAppRouter("/management/locations");

      expect(screen.getByText("Кабинеты")).toBeInTheDocument();
    },
  );

  it.each(["lab_assistant", "lab_manager"] as UserRole[])(
    "отображает категории для роли %s",
    (role) => {
      mockAuth(role);

      renderAppRouter("/management/categories");

      expect(screen.getByText("Категории")).toBeInTheDocument();
    },
  );

  it("не разрешает администратору открывать оборудование в управлении", async () => {
    mockAuth("admin");

    renderAppRouter("/management/equipment");

    await waitFor(() => {
      expect(
        screen.queryByText("Оборудование в управлении"),
      ).not.toBeInTheDocument();
    });

    expect(screen.getByText("Страница профиля")).toBeInTheDocument();
  });

  it("не разрешает лаборанту открывать пользователей", async () => {
    mockAuth("lab_assistant");

    renderAppRouter("/management/users");

    await waitFor(() => {
      expect(screen.queryByText("Пользователи")).not.toBeInTheDocument();
    });

    expect(screen.getByText("Страница профиля")).toBeInTheDocument();
  });

  it("перенаправляет неизвестный адрес на профиль", async () => {
    mockAuth("admin");

    renderAppRouter("/unknown");

    expect(await screen.findByText("Страница профиля")).toBeInTheDocument();
  });
});
