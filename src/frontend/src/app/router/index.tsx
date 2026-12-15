import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "@/screens/LoginPage";
import UsersPage from "@/screens/UsersPage";

import { ProtectedLayout } from "@/app/layouts/ProtectedLayout";
import ProtectedRoute from "./guards/ProtectedRoute";
import RoleGuard from "./guards/RoleGuard";
import { paths } from "./paths";
import { ProfilePage } from "@/screens/ProfilePage";

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={paths.login.route} element={<LoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <ProtectedLayout />
            </ProtectedRoute>
          }
        >
          <Route path={paths.profile.route} element={<ProfilePage />} />

          <Route
            path={paths.users.route}
            element={
              <RoleGuard allowRoles={["admin"]}>
                <UsersPage />
              </RoleGuard>
            }
          />
        </Route>

        <Route
          path="/"
          element={<Navigate to={paths.profile.route} replace />}
        />

        <Route
          path="*"
          element={<Navigate to={paths.profile.route} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
