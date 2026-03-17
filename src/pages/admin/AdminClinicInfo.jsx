import { useState, useEffect } from "react";
import api from "../../services/api";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PeopleIcon from "@mui/icons-material/People";
import EventNoteIcon from "@mui/icons-material/EventNote";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const AdminClinicInfo = () => {
  const [clinic, setClinic] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClinicData = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await api.get("/admin/clinic");
        setClinic(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load clinic information.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchClinicData();
  }, []);

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading clinic information...</p>
      </div>
    );
  }

  return (
    <div className="clinic-info-page">
      <div className="page-header">
        <div>
          <h1>Clinic Information</h1>
          <p>Global configuration and statistics</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <WarningAmberIcon fontSize="small" />
          <span>{error}</span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(37, 99, 235, 0.1)", color: "var(--primary)" }}>
            <PeopleIcon />
          </div>
          <div className="stat-value">{clinic?.userCount ?? 0}</div>
          <div className="stat-label">Registered Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(139, 92, 246, 0.1)", color: "var(--accent)" }}>
            <EventNoteIcon />
          </div>
          <div className="stat-value">{clinic?.appointmentCount ?? 0}</div>
          <div className="stat-label">Total Appointments</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Core Details</h3>
          <span className="badge badge-info">{clinic?.code}</span>
        </div>
        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Official Name</span>
            <span className="detail-value">{clinic?.name || "—"}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Identification Code</span>
            <span className="detail-value">{clinic?.code || "—"}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Status</span>
            <span className="detail-value">
              <span className="badge badge-success">Active</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminClinicInfo;