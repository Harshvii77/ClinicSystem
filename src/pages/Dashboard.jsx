import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import EventNoteIcon from "@mui/icons-material/EventNote";
import MedicationIcon from "@mui/icons-material/Medication";
import DescriptionIcon from "@mui/icons-material/Description";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PeopleIcon from "@mui/icons-material/People";
import ListAltIcon from "@mui/icons-material/ListAlt";
import HealingIcon from "@mui/icons-material/Healing";

const ROLE_DASHBOARD_CARDS = {
    admin: [
        { icon: <LocalHospitalIcon />, title: "Clinic Info", to: "/admin/clinic", color: "var(--primary)" },
        { icon: <PeopleIcon />, title: "Manage Users", to: "/admin/users", color: "var(--accent)" },
    ],
    patient: [
        { icon: <CalendarMonthIcon />, title: "Book Appointment", to: "/appointments/book", color: "var(--primary)" },
        { icon: <EventNoteIcon />, title: "My Appointments", to: "/appointments", color: "var(--accent)" },
        { icon: <MedicationIcon />, title: "Prescriptions", to: "/prescriptions", color: "var(--success)" },
        { icon: <DescriptionIcon />, title: "Reports", to: "/reports", color: "var(--info)" },
    ],
    receptionist: [
        { icon: <ListAltIcon />, title: "Daily Queue", to: "/queue", color: "var(--primary)" },
    ],
    doctor: [
        { icon: <HealingIcon />, title: "My Queue", to: "/doctor/queue", color: "var(--primary)" },
    ],
};

const Dashboard = () => {
    const { user } = useAuth();
    const userRole = user?.role?.toLowerCase() || "patient";
    const dashboardCards = ROLE_DASHBOARD_CARDS[userRole] || ROLE_DASHBOARD_CARDS.patient;

    return (
        <div className="dashboard-page">
            <div className="page-header">
                <div>
                    <h1>Welcome back, {user?.name || "User"}</h1>
                    <p>
                        {user?.clinicName || "Portal"} &middot;{" "}
                        <span className="badge badge-primary" style={{ textTransform: "capitalize" }}>
                            {userRole}
                        </span>
                    </p>
                </div>
            </div>

            <div className="stats-grid">
                {dashboardCards.map((card) => (
                    <Link key={card.to} to={card.to} className="stat-card">
                        <div className="stat-icon" style={{ background: `${card.color}15`, color: card.color }}>
                            {card.icon}
                        </div>
                        <div className="stat-value">{card.title}</div>
                        <div className="stat-label">{card.desc}</div>
                    </Link>
                ))}
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Personal Information</h3>
                </div>
                <div className="detail-grid">
                    <div className="detail-item">
                        <span className="detail-label">Name</span>
                        <span className="detail-value">{user?.name || "—"}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Email</span>
                        <span className="detail-value">{user?.email || "—"}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Role</span>
                        <span className="detail-value" style={{ textTransform: "capitalize" }}>{userRole}</span>
                    </div>
                    {user?.clinicName && (
                        <div className="detail-item">
                            <span className="detail-label">Clinic</span>
                            <span className="detail-value">{user.clinicName}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;