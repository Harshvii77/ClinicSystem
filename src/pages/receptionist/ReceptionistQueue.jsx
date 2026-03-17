import { useState, useEffect } from "react";
import api from "../../services/api";
import ListAltIcon from "@mui/icons-material/ListAlt";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import PersonIcon from "@mui/icons-material/Person";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import RefreshIcon from "@mui/icons-material/Refresh";
import InboxIcon from "@mui/icons-material/Inbox";

const STATUS_CONFIG = {
  waiting: { label: "Waiting", badge: "badge-warning", icon: <HourglassEmptyIcon fontSize="small" /> },
  in_progress: { label: "In Progress", badge: "badge-info", icon: <PlayArrowIcon fontSize="small" /> },
  "in-progress": { label: "In Progress", badge: "badge-info", icon: <PlayArrowIcon fontSize="small" /> },
  done: { label: "Done", badge: "badge-success", icon: <CheckCircleIcon fontSize="small" /> },
  skipped: { label: "Skipped", badge: "badge-gray", icon: <SkipNextIcon fontSize="small" /> },
};

const ReceptionistQueue = () => {
  const [queue, setQueue] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchQueueEntries = async (date) => {
    setIsLoading(true);
    setError("");
    try {
      const response = await api.get(`/queue?date=${date}`);
      const data = response.data;
      const list = Array.isArray(data) ? data : (data.queue || data.data || []);
      setQueue(list);
    } catch (err) {
      setError(err.response?.data?.message || "Could not retrieve the queue for this date.");
      setQueue([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQueueEntries(selectedDate);
  }, [selectedDate]);

  const handleStatusUpdate = async (queueId, newStatus) => {
    setUpdatingId(queueId);
    try {
      await api.patch(`/queue/${queueId}`, { status: newStatus });
      await fetchQueueEntries(selectedDate);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update patient status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const config = STATUS_CONFIG[status?.toLowerCase()] || { label: status, badge: "badge-gray", icon: null };
    return (
      <span className={`badge ${config.badge}`} style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  const getPatientDisplayName = (entry) => {
    return entry.patientName || entry.patient?.name || entry.appointment?.patient?.name || "Patient";
  };

  const getEntryTime = (entry) => {
    return entry.timeSlot || entry.appointment?.timeSlot || "N/A";
  };

  const queueCounts = {
    total: queue.length,
    waiting: queue.filter((e) => e.status?.toLowerCase() === "waiting").length,
    active: queue.filter((e) => ["in_progress", "in-progress"].includes(e.status?.toLowerCase())).length,
    done: queue.filter((e) => e.status?.toLowerCase() === "done").length,
  };

  return (
    <div className="queue-page">
      <div className="page-header">
        <div>
          <h1>Daily Queue</h1>
          <p>Real-time patient flow management</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <input
            type="date"
            className="form-input"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{ width: "auto" }}
          />
          <button className="btn btn-secondary btn-sm" onClick={() => fetchQueueEntries(selectedDate)}>
            <RefreshIcon fontSize="small" />
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(37, 99, 235, 0.1)", color: "var(--primary)" }}>
            <PersonIcon />
          </div>
          <div className="stat-value">{queueCounts.total}</div>
          <div className="stat-label">Total Patients</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(245, 158, 11, 0.1)", color: "var(--warning)" }}>
            <HourglassEmptyIcon />
          </div>
          <div className="stat-value">{queueCounts.waiting}</div>
          <div className="stat-label">Waiting</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(59, 130, 246, 0.1)", color: "var(--info)" }}>
            <PlayArrowIcon />
          </div>
          <div className="stat-value">{queueCounts.active}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(16, 185, 129, 0.1)", color: "var(--success)" }}>
            <CheckCircleIcon />
          </div>
          <div className="stat-value">{queueCounts.done}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      {error && <div className="alert alert-error"><WarningAmberIcon fontSize="small" /> {error}</div>}

      {isLoading ? (
        <div className="loading-screen" style={{ minHeight: "300px" }}>
          <div className="spinner"></div>
          <p>Refreshing queue...</p>
        </div>
      ) : queue.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><InboxIcon style={{ fontSize: 64 }} /></div>
            <h3>No entries found</h3>
            <p>The queue is empty for the selected date.</p>
          </div>
        </div>
      ) : (
        <div className="queue-list">
          {queue.map((entry, index) => {
            const status = entry.status?.toLowerCase();
            const isActive = status === "in_progress" || status === "in-progress";
            const id = entry.id || entry._id;
            const isUpdating = updatingId === id;

            return (
              <div 
                key={id || index} 
                className={`queue-card ${isActive ? "queue-card-active" : ""} ${status === "done" ? "queue-card-done" : ""} ${status === "skipped" ? "queue-card-skipped" : ""}`}
              >
                <div className="queue-card-token">
                  <span className="token-number">{entry.tokenNumber || index + 1}</span>
                </div>
                <div className="queue-card-info">
                  <div className="queue-patient-name">{getPatientDisplayName(entry)}</div>
                  <div className="queue-meta">
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <AccessTimeIcon style={{ fontSize: 16 }} /> {getEntryTime(entry)}
                    </span>
                    {getStatusBadge(entry.status)}
                  </div>
                </div>
                <div className="queue-card-actions">
                  {status === "waiting" && (
                    <div className="queue-actions">
                      <button 
                        className="btn btn-sm btn-primary" 
                        disabled={isUpdating}
                        onClick={() => handleStatusUpdate(id, "in-progress")}
                      >
                        <PlayArrowIcon fontSize="small" /> {isUpdating ? "..." : "Start"}
                      </button>
                      <button 
                        className="btn btn-sm btn-secondary" 
                        disabled={isUpdating}
                        onClick={() => handleStatusUpdate(id, "skipped")}
                      >
                        <SkipNextIcon fontSize="small" /> Skip
                      </button>
                    </div>
                  )}
                  {isActive && (
                    <div className="queue-actions">
                      <button 
                        className="btn btn-sm btn-success" 
                        disabled={isUpdating}
                        onClick={() => handleStatusUpdate(id, "done")}
                      >
                        <CheckCircleIcon fontSize="small" /> {isUpdating ? "..." : "Complete"}
                      </button>
                    </div>
                  )}
                  {["done", "skipped"].includes(status) && (
                    <span style={{ fontSize: "0.875rem", color: "var(--text-muted)", fontWeight: 500 }}>
                      Closed
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ReceptionistQueue;