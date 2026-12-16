import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "@/screens/LoginPage";
import UsersPage from "@/screens/UsersPage";

import { ProtectedLayout } from "@/app/layouts/ProtectedLayout";
import ProtectedRoute from "./guards/ProtectedRoute";
import RoleGuard from "./guards/RoleGuard";
import { paths } from "./paths";
import { ProfilePage } from "@/screens/ProfilePage";
import { EquipmentPage } from "@/screens/EquipmentPage";
import { EquipmentDetailPage } from "@/screens/EquipmentDetailsPage";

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

          <Route
            path={paths.equipment.route}
            element={
              <RoleGuard
                allowRoles={["lab_assistant", "lab_manager", "repairman"]}
              >
                <EquipmentPage />
              </RoleGuard>
            }
          />

          <Route
            path={paths.equipmentDetail.route}
            element={
              <RoleGuard
                allowRoles={["lab_assistant", "lab_manager", "repairman"]}
              >
                <EquipmentDetailPage />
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
