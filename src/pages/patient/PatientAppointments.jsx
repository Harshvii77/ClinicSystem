import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import EventNoteIcon from "@mui/icons-material/EventNote";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const STATUS_MAP = {
  queued: "badge-info",
  waiting: "badge-warning",
  in_progress: "badge-primary",
  "in-progress": "badge-primary",
  done: "badge-success",
  skipped: "badge-gray",
};

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await api.get("/appointments/my");
        const data = response.data;
        setAppointments(Array.isArray(data) ? data : (data.appointments || []));
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your appointments.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase();
    const className = STATUS_MAP[s] || "badge-gray";
    return <span className={`badge ${className}`}>{status}</span>;
  };

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading your medical schedule...</p>
      </div>
    );
  }

  return (
    <div className="appointments-page">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p>You have {appointments.length} total visits scheduled</p>
        </div>
        <Link to="/appointments/book" className="btn btn-primary">
          <AddCircleOutlineIcon fontSize="small" /> 
          <span>Book Appointment</span>
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <WarningAmberIcon fontSize="small" />
          <span>{error}</span>
        </div>
      )}

      {appointments.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">
              <CalendarMonthIcon style={{ fontSize: 64 }} />
            </div>
            <h3>No appointments booked</h3>
            <p>Ready for a checkup? Schedule your first visit today.</p>
            <Link to="/appointments/book" className="btn btn-secondary" style={{ marginTop: "1rem" }}>
              Book Now
            </Link>
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Token</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((apt) => (
                <tr key={apt.id || apt._id}>
                  <td style={{ fontWeight: 600 }}>
                    {apt.appointmentDate ? new Date(apt.appointmentDate).toLocaleDateString() : "—"}
                  </td>
                  <td>{apt.timeSlot || "—"}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: "var(--primary)" }}>
                      {apt.queueEntry?.tokenNumber ?? "—"}
                    </span>
                  </td>
                  <td>{getStatusBadge(apt.status)}</td>
                  <td>
                    <Link to={`/appointments/${apt.id || apt._id}`} className="btn btn-sm btn-secondary">
                      <VisibilityIcon fontSize="small" /> View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PatientAppointments;