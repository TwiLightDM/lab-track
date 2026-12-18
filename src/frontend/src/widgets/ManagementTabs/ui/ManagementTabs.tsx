import { NavLink } from "react-router-dom";
import { useAuth } from "@/entities/user/hook/useAuth";
import { MANAGEMENT_TABS } from "../model/tabs";

import "./ManagementTabs.sass";

export const ManagementTabs = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="ManagementTabs">
      {MANAGEMENT_TABS.filter((tab) => tab.roles.includes(user.role)).map(
        (tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              `ManagementTabs__Tab ${
                isActive ? "ManagementTabs__Tab--Active" : ""
              }`
            }
          >
            {tab.label}
          </NavLink>
        ),
      )}
    </div>
  );
};
