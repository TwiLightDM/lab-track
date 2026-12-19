import { NavLink } from "react-router-dom";

import { useAuth } from "@/entities/user/hook/useAuth";

import { ROLE_NAVIGATION } from "../model/navigation";
import profileIcon from "./Profile.svg";

import "./AppHeader.sass";

export const AppHeader = () => {
  const { user } = useAuth();

  if (!user) return null;

  const tabs = ROLE_NAVIGATION[user.role];

  return (
    <div className="AppHeader__Full">
      <header className="AppHeader">
        <div className="AppHeader__Container">
          <div className="AppHeader__Logo">LAB TRACK</div>

          <nav className="AppHeader__Navigation">
            {tabs.map((tab) => (
              <NavLink
                key={tab.path}
                to={tab.path}
                className={({ isActive }) =>
                  `AppHeader__Tab ${isActive ? "AppHeader__Tab--Active" : ""}`
                }
              >
                <span className="AppHeader__TabIcon" aria-hidden="true">
                  {tab.icon === "profile" ? (
                    <img src={profileIcon} alt="" />
                  ) : tab.icon === "equipment" ? (
                    <svg viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <path d="M7 8h10M7 12h10M7 16h5" />
                    </svg>
                  ) : tab.icon === "management" ? (
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M4 21V7l8-4 8 4v14" />
                      <path d="M9 21v-6h6v6M8 9h.01M12 9h.01M16 9h.01" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none">
                      <circle cx="9" cy="8" r="3" />
                      <path d="M3 20c0-3.3 2.5-5 6-5" />
                      <circle cx="17" cy="9" r="2.5" />
                      <path d="M14 16c3.5-.5 7 1.1 7 4" />
                    </svg>
                  )}
                </span>

                <span className="AppHeader__TabLabel">{tab.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
    </div>
  );
};
