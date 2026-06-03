import {
  BarChart3,
  CirclePlus,
  History,
  House,
  Sprout,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home", icon: House },
  { to: "/add", label: "Add Effort", icon: CirclePlus },
  { to: "/insights", label: "Insights", icon: BarChart3 },
  { to: "/history", label: "History", icon: History },
];

export default function AppShell({ children }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-mark">
          <Sprout size={19} strokeWidth={2.4} />
        </div>
        <div>
          <p className="eyebrow">Daily progress</p>
          <p className="brand-name">Effort Tracker</p>
        </div>
      </header>

      <main className="page-content">{children}</main>

      <nav className="bottom-nav" aria-label="Main navigation">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "nav-item-active" : ""}`
            }
          >
            <Icon size={21} strokeWidth={2.1} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
