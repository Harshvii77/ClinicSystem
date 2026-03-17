import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";
import EventNoteIcon from "@mui/icons-material/EventNote";
import MedicationIcon from "@mui/icons-material/Medication";
import DescriptionIcon from "@mui/icons-material/Description";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InboxIcon from "@mui/icons-material/Inbox";

const STATUS_MAP = {
  queued: "badge-info",
  waiting: "badge-warning",
  in_progress: "badge-primary",
  "in-progress": "badge-primary",
  done: "badge-success",
  skipped: "badge-gray",
};

const AppointmentDetail = () => {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetail = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await api.get(`/appointments/${id}`);
        setAppointment(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to retrieve appointment details.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase();
    const className = STATUS_MAP[s] || "badge-gray";
    return <span className={`badge ${className}`}>{status}</span>;
  };

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Fetching appointment data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <WarningAmberIcon fontSize="small" />
        <span>{error}</span>
        <Link to="/appointments" className="btn btn-sm btn-secondary" style={{ marginLeft: "auto" }}>
          Back to list
        </Link>
      </div>
    );
  }

  const apt = appointment;

  return (
    <div className="appointment-detail-page">
      <div className="page-header">
        <div>
          <h1>Appointment Details</h1>
          <p>Reference: #{apt?.id || apt?._id || id}</p>
        </div>
        <Link to="/appointments" className="btn btn-secondary">
          <ArrowBackIcon fontSize="small" />
          <span>Back</span>
        </Link>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Quick Overview</h3>
          {getStatusBadge(apt?.status)}
        </div>
        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Date</span>
            <span className="detail-value">
              {apt?.appointmentDate ? new Date(apt.appointmentDate).toLocaleDateString() : "—"}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Time Slot</span>
            <span className="detail-value">{apt?.timeSlot || "—"}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Queue Token</span>
            <span className="detail-value" style={{ fontWeight: 700, color: "var(--primary)" }}>
              {apt?.queueEntry?.tokenNumber ?? "—"}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Current Status</span>
            <span className="detail-value" style={{ textTransform: "capitalize" }}>
              {apt?.status || "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="stats-grid" style={{ marginTop: "2rem" }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <h3>
              <MedicationIcon style={{ fontSize: 20, marginRight: 8 }} />
              Prescription
            </h3>
          </div>
          {apt?.prescription ? (
            <div>
              {apt.prescription.medicines?.length > 0 && (
                <div className="table-wrap" style={{ border: "none" }}>
                  <table style={{ border: "1px solid var(--border-light)" }}>
                    <thead>
                      <tr>
                        <th>Medicine</th>
                        <th>Dosage</th>
                        <th>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apt.prescription.medicines.map((med, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 500 }}>{typeof med === "string" ? med : med.name}</td>
                          <td>{typeof med === "string" ? "—" : (med.dosage || "—")}</td>
                          <td>{typeof med === "string" ? "—" : (med.duration || "—")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {apt.prescription.notes && (
                <div style={{ marginTop: "1rem", padding: "1rem", background: "var(--bg-app)", borderRadius: "var(--radius-sm)" }}>
                  <span className="detail-label">Doctor's Notes</span>
                  <p style={{ marginTop: "0.25rem", fontSize: "0.9375rem" }}>{apt.prescription.notes}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: "2rem" }}>
              <InboxIcon style={{ opacity: 0.3 }} />
              <p>No prescription issued yet.</p>
            </div>
          )}
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <h3>
              <DescriptionIcon style={{ fontSize: 20, marginRight: 8 }} />
              Medical Report
            </h3>
          </div>
          {apt?.report ? (
            <div className="detail-grid" style={{ gridTemplateColumns: "1fr" }}>
              {apt.report.diagnosis && (
                <div className="detail-item">
                  <span className="detail-label">Diagnosis</span>
                  <span className="detail-value">{apt.report.diagnosis}</span>
                </div>
              )}
              {apt.report.testRecommended && (
                <div className="detail-item" style={{ marginTop: "1rem" }}>
                  <span className="detail-label">Recommended Tests</span>
                  <span className="detail-value">{apt.report.testRecommended}</span>
                </div>
              )}
              {apt.report.remarks && (
                <div className="detail-item" style={{ marginTop: "1rem" }}>
                  <span className="detail-label">Doctor Remarks</span>
                  <span className="detail-value">{apt.report.remarks}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: "2rem" }}>
              <InboxIcon style={{ opacity: 0.3 }} />
              <p>No medical report generated yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetail;