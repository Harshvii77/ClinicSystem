import { useState, useEffect } from "react";
import api from "../../services/api";
import DescriptionIcon from "@mui/icons-material/Description";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InboxIcon from "@mui/icons-material/Inbox";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

const PatientReports = () => {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyReports = async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await api.get("/reports/my");
      const data = response.data;
      setReports(Array.isArray(data) ? data : (data.reports || data.data || []));
    } catch (err) {
      setError(err.response?.data?.message || "Cloud not retrieve medical reports.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, []);

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Retrieving your medical history...</p>
      </div>
    );
  }

  return (
    <div className="reports-page">
      <div className="page-header">
        <div>
          <h1>My Medical Reports</h1>
          <p>Complete record of your diagnoses and recommendations</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <WarningAmberIcon fontSize="small" />
          <span>{error}</span>
        </div>
      )}

      {reports.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><InboxIcon style={{ fontSize: 64 }} /></div>
            <h3>No medical reports</h3>
            <p>Once a doctor generates a report for your visit, it will appear here.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {reports.map((report, index) => (
            <div className="card" key={report.id || report._id || index} style={{ marginBottom: 0 }}>
              <div className="card-header">
                <h3>Case Summary #{report.appointmentId?.slice(-6) || index + 1}</h3>
                <span className="badge badge-primary" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <CalendarTodayIcon style={{ fontSize: 16 }} />
                  {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : "—"}
                </span>
              </div>
              
              <div className="detail-grid">
                {report.diagnosis && (
                  <div className="detail-item">
                    <span className="detail-label">Confirmed Diagnosis</span>
                    <span className="detail-value">{report.diagnosis}</span>
                  </div>
                )}
                {report.testRecommended && (
                  <div className="detail-item">
                    <span className="detail-label">Recommended Tests</span>
                    <span className="detail-value">{report.testRecommended}</span>
                  </div>
                )}
              </div>
              
              {report.remarks && (
                <div style={{ marginTop: "1.5rem", padding: "1rem", background: "var(--bg-app)", borderRadius: "var(--radius-sm)" }}>
                  <span className="detail-label">Doctor's Remarks</span>
                  <p style={{ marginTop: "0.25rem", color: "var(--text-primary)", fontSize: "0.9375rem" }}>
                    {report.remarks}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientReports;