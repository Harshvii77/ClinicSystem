import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import HealingIcon from "@mui/icons-material/Healing";
import MedicationIcon from "@mui/icons-material/Medication";
import DescriptionIcon from "@mui/icons-material/Description";
import PersonIcon from "@mui/icons-material/Person";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import InboxIcon from "@mui/icons-material/Inbox";
import RefreshIcon from "@mui/icons-material/Refresh";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

const STATUS_CONFIG = {
  waiting: { label: "Waiting", badge: "badge-warning", icon: <HourglassEmptyIcon fontSize="small" /> },
  in_progress: { label: "In Progress", badge: "badge-info", icon: <PlayArrowIcon fontSize="small" /> },
  "in-progress": { label: "In Progress", badge: "badge-info", icon: <PlayArrowIcon fontSize="small" /> },
  done: { label: "Done", badge: "badge-success", icon: <CheckCircleIcon fontSize="small" /> },
  skipped: { label: "Skipped", badge: "badge-gray", icon: <SkipNextIcon fontSize="small" /> },
};

const DoctorQueue = () => {
  const [queue, setQueue] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchDoctorQueue = async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await api.get("/doctor/queue");
      const data = response.data;
      setQueue(Array.isArray(data) ? data : (data.queue || data.data || []));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load patient queue.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorQueue();
  }, []);

  const getStatusBadge = (status) => {
    const config = STATUS_CONFIG[status?.toLowerCase()] || { label: status, badge: "badge-gray", icon: null };
    return (
      <span className={`badge ${config.badge}`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        {config.icon} {config.label}
      </span>
    );
  };

  const getPatientName = (entry) => {
    return entry.patientName || entry.patient?.name || entry.appointment?.patient?.name || "Patient";
  };

  const getAppointmentId = (entry) => {
    return entry.appointmentId || entry.appointment_id || entry.appointment?.id || entry.id;
  };

  const getSlot = (entry) => {
    return entry.timeSlot || entry.appointment?.timeSlot || "";
  };

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading your queue...</p>
      </div>
    );
  }

  return (
    <div className="doctor-queue-page">
      <div className="page-header">
        <div>
          <h1>My Daily Queue</h1>
          <p>You have {queue.length} appointment(s) today</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={fetchDoctorQueue}>
          <RefreshIcon fontSize="small" /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-error"><WarningAmberIcon fontSize="small" /> {error}</div>}

      {queue.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><InboxIcon style={{ fontSize: 64 }} /></div>
            <h3>No patients today</h3>
            <p>Your queue is currently empty.</p>
          </div>
        </div>
      ) : (
        <div className="queue-list">
          {queue.map((entry, index) => {
            const appointmentId = getAppointmentId(entry);
            const status = entry.status?.toLowerCase();
            const isActive = status === "in_progress" || status === "in-progress";

            return (
              <div
                key={entry.id || entry._id || index}
                className={`queue-card ${isActive ? "queue-card-active" : ""} ${status === "done" ? "queue-card-done" : ""} ${status === "skipped" ? "queue-card-skipped" : ""}`}
              >
                <div className="queue-card-token">
                  <span className="token-number">{entry.tokenNumber ?? index + 1}</span>
                </div>
                <div className="queue-card-info">
                  <div className="queue-patient-name">
                    <PersonIcon fontSize="small" style={{ color: "var(--text-muted)", marginRight: 4 }} />
                    {getPatientName(entry)}
                  </div>
                  <div className="queue-meta">
                    {getSlot(entry) && (
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <AccessTimeIcon style={{ fontSize: 16 }} /> {getSlot(entry)}
                      </span>
                    )}
                    {getStatusBadge(entry.status)}
                  </div>
                </div>
                <div className="queue-card-actions">
                  <div className="queue-actions">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => navigate(`/doctor/prescriptions/${appointmentId}`)}
                      disabled={!appointmentId}
                    >
                      <MedicationIcon fontSize="small" /> Medicines
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => navigate(`/doctor/reports/${appointmentId}`)}
                      disabled={!appointmentId}
                    >
                      <DescriptionIcon fontSize="small" /> Report
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DoctorQueue;