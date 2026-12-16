import { Outlet } from "react-router-dom";

import { AppHeader } from "@/widgets/app-header";

import "./ProtectedLayout.sass";

export const ProtectedLayout = () => {
  return (
    <div className="ProtectedLayout">
      <AppHeader />

      <main className="ProtectedLayout__Content">
        <Outlet />
      </main>
    </div>
  );
};
