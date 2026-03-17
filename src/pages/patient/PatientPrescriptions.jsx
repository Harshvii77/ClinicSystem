import { useState, useEffect } from "react";
import api from "../../services/api";
import MedicationIcon from "@mui/icons-material/Medication";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InboxIcon from "@mui/icons-material/Inbox";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

const PatientPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyPrescriptions = async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await api.get("/prescriptions/my");
      const data = response.data;
      setPrescriptions(Array.isArray(data) ? data : (data.prescriptions || data.data || []));
    } catch (err) {
      setError(err.response?.data?.message || "Cloud not retrieve prescriptions list.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPrescriptions();
  }, []);

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading prescription records...</p>
      </div>
    );
  }

  return (
    <div className="prescriptions-page">
      <div className="page-header">
        <div>
          <h1>My Prescriptions</h1>
          <p>Historical record of issued medications</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <WarningAmberIcon fontSize="small" />
          <span>{error}</span>
        </div>
      )}

      {prescriptions.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><InboxIcon style={{ fontSize: 64 }} /></div>
            <h3>No records available</h3>
            <p>Your prescriptions will be listed here after your checkups.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {prescriptions.map((rx, index) => (
            <div className="card" key={rx.id || rx._id || index} style={{ marginBottom: 0 }}>
              <div className="card-header">
                <h3>Ref: #{rx.appointmentId || rx.id?.slice(-6) || index + 1}</h3>
                <span className="badge badge-info" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <AccessTimeIcon style={{ fontSize: 16 }} />
                  {rx.createdAt ? new Date(rx.createdAt).toLocaleDateString() : "—"}
                </span>
              </div>

              {rx.medicines && rx.medicines.length > 0 && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Medication Name</th>
                        <th>Dosage</th>
                        <th>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rx.medicines.map((med, j) => (
                        <tr key={j}>
                          <td style={{ fontWeight: 600 }}>{typeof med === "string" ? med : med.name}</td>
                          <td>{typeof med === "string" ? "—" : (med.dosage || "—")}</td>
                          <td>{typeof med === "string" ? "—" : (med.duration || "—")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {rx.notes && (
                <div style={{ marginTop: "1rem", padding: "1rem", background: "var(--bg-app)", borderRadius: "var(--radius-sm)" }}>
                  <span className="detail-label">Physician's Notes</span>
                  <p style={{ marginTop: "0.25rem", color: "var(--text-primary)" }}>{rx.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientPrescriptions;