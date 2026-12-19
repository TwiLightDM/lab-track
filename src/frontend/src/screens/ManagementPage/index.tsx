import { Outlet } from "react-router-dom";

import { ManagementTabs } from "@/widgets/ManagementTabs";

import "./ManagementPage.sass";

export const ManagementPage = () => {
  return (
    <main className="ManagementPage">
      <div className="ManagementPage__Header">
        <h1 className="ManagementPage__Title">Управление</h1>
      </div>

      <ManagementTabs />

      <Outlet />
    </main>
  );
};
