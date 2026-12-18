import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "@/screens/LoginPage";

import { ProtectedLayout } from "@/app/layouts/ProtectedLayout";
import ProtectedRoute from "./guards/ProtectedRoute";
import RoleGuard from "./guards/RoleGuard";
import { paths } from "./paths";
import { ProfilePage } from "@/screens/ProfilePage";
import { EquipmentPage } from "@/screens/EquipmentPage";
import { EquipmentDetailPage } from "@/screens/EquipmentDetailsPage";
import { ManagementPage } from "@/screens/ManagementPage";

import {
  UsersContent,
  EquipmentContent,
  LocationsContent,
  CategoriesContent,
} from "@/widgets/ManagementSections";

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

          <Route
            path="/management"
            element={
              <RoleGuard allowRoles={["admin", "lab_assistant", "lab_manager"]}>
                <ManagementPage />
              </RoleGuard>
            }
          >
            <Route index element={<Navigate to="equipment" replace />} />

            <Route
              path="users"
              element={
                <RoleGuard allowRoles={["admin"]}>
                  <UsersContent />
                </RoleGuard>
              }
            />

            <Route
              path="equipment"
              element={
                <RoleGuard allowRoles={["lab_assistant", "lab_manager"]}>
                  <EquipmentContent />
                </RoleGuard>
              }
            />

            <Route
              path="locations"
              element={
                <RoleGuard allowRoles={["lab_assistant", "lab_manager"]}>
                  <LocationsContent />
                </RoleGuard>
              }
            />

            <Route
              path="categories"
              element={
                <RoleGuard allowRoles={["lab_assistant", "lab_manager"]}>
                  <CategoriesContent />
                </RoleGuard>
              }
            />
          </Route>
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
