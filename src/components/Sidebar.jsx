import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PeopleIcon from "@mui/icons-material/People";
import EventNoteIcon from "@mui/icons-material/EventNote";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import MedicationIcon from "@mui/icons-material/Medication";
import DescriptionIcon from "@mui/icons-material/Description";
import ListAltIcon from "@mui/icons-material/ListAlt";
import HealingIcon from "@mui/icons-material/Healing";
import LogoutIcon from "@mui/icons-material/Logout";

const NAV_ITEMS_BY_ROLE = {
  admin: [
    { type: "section", label: "Management" },
    { type: "link", to: "/dashboard", icon: <DashboardIcon fontSize="small" />, label: "Dashboard" },
    { type: "link", to: "/admin/clinic", icon: <LocalHospitalIcon fontSize="small" />, label: "Clinic Info" },
    { type: "link", to: "/admin/users", icon: <PeopleIcon fontSize="small" />, label: "Users" },
  ],
  patient: [
    { type: "section", label: "Appointments" },
    { type: "link", to: "/dashboard", icon: <DashboardIcon fontSize="small" />, label: "Dashboard" },
    { type: "link", to: "/appointments", icon: <EventNoteIcon fontSize="small" />, label: "My Appointments" },
    { type: "link", to: "/appointments/book", icon: <CalendarMonthIcon fontSize="small" />, label: "Book Appointment" },
    { type: "section", label: "Records" },
    { type: "link", to: "/prescriptions", icon: <MedicationIcon fontSize="small" />, label: "My Prescriptions" },
    { type: "link", to: "/reports", icon: <DescriptionIcon fontSize="small" />, label: "My Reports" },
  ],
  receptionist: [
    { type: "section", label: "Queue" },
    { type: "link", to: "/dashboard", icon: <DashboardIcon fontSize="small" />, label: "Dashboard" },
    { type: "link", to: "/queue", icon: <ListAltIcon fontSize="small" />, label: "Daily Queue" },
  ],
  doctor: [
    { type: "section", label: "Clinical" },
    { type: "link", to: "/dashboard", icon: <DashboardIcon fontSize="small" />, label: "Dashboard" },
    { type: "link", to: "/doctor/queue", icon: <HealingIcon fontSize="small" />, label: "My Queue" },
  ],
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const userRole = user?.role?.toLowerCase() || "patient";
  const items = NAV_ITEMS_BY_ROLE[userRole] || NAV_ITEMS_BY_ROLE.patient;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <>
      <div className="sidebar-brand">
        <h2>
          <LocalHospitalIcon style={{ fontSize: 24 }} />
          <span>CMS</span>
        </h2>
        <span className="clinic-sub">{user?.clinicName || "Clinic Management"}</span>
      </div>

      <nav className="sidebar-nav">
        {items.map((item, index) =>
          item.type === "section" ? (
            <div key={`section-${index}`} className="nav-section-label">
              {item.label}
            </div>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              end={item.to === "/dashboard"}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          )
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">{userInitials}</div>
          <div className="user-info">
            <div className="user-name">{user?.name || "User"}</div>
            <div className="user-role">{userRole}</div>
          </div>
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          <LogoutIcon fontSize="small" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );
};

export default Sidebar;