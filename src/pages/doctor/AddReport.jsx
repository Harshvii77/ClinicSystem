import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import DescriptionIcon from "@mui/icons-material/Description";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

const AddReport = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  
  const [reportData, setReportData] = useState({
    diagnosis: "",
    testRecommended: "",
    remarks: ""
  });
  const [status, setStatus] = useState({ error: "", success: "" });
  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setReportData(prev => ({ ...prev, [id]: value }));
  };

  const saveMedicalReport = async (e) => {
    e.preventDefault();
    setStatus({ error: "", success: "" });

    if (!reportData.diagnosis.trim()) {
      setStatus({ ...status, error: "Diagnosis details are mandatory." });
      return;
    }

    setIsSaving(true);
    try {
      await api.post(`/reports/${appointmentId}`, {
        diagnosis: reportData.diagnosis.trim(),
        testRecommended: reportData.testRecommended.trim(),
        remarks: reportData.remarks.trim(),
      });
      setStatus({ error: "", success: "Medical report has been logged successfully." });
      setTimeout(() => navigate("/doctor/queue"), 1500);
    } catch (err) {
      setStatus({ ...status, error: err.response?.data?.message || "Internal system error occurred." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="report-entry-page">
      <div className="page-header">
        <div>
          <h1>Generate Medical Report</h1>
          <p>Documenting case for appointment #{appointmentId}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/doctor/queue")}>
          <ArrowBackIcon fontSize="small" /> 
          <span>Return to Queue</span>
        </button>
      </div>

      <div className="card" style={{ maxWidth: "640px" }}>
        {status.error && (
          <div className="alert alert-error">
            <WarningAmberIcon fontSize="small" />
            <span>{status.error}</span>
          </div>
        )}
        {status.success && (
          <div className="alert alert-success">
            <CheckCircleOutlineIcon fontSize="small" />
            <span>{status.success}</span>
          </div>
        )}

        <form onSubmit={saveMedicalReport}>
          <div className="form-group">
            <label htmlFor="diagnosis" className="form-label">Diagnosis Findings</label>
            <textarea
              id="diagnosis"
              className="form-textarea"
              rows="3"
              placeholder="Primary diagnosis details..."
              value={reportData.diagnosis}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="testRecommended" className="form-label">Recommended Lab Tests</label>
            <input
              id="testRecommended"
              className="form-input"
              placeholder="e.g. CBC, Lipid Profile"
              value={reportData.testRecommended}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="remarks" className="form-label">Clinical Remarks</label>
            <textarea
              id="remarks"
              className="form-textarea"
              rows="4"
              placeholder="Additional observations or advice..."
              value={reportData.remarks}
              onChange={handleInputChange}
            />
          </div>

          <div style={{ marginTop: "2rem" }}>
            <button type="submit" className="btn btn-primary btn-block" disabled={isSaving}>
              {isSaving ? "Submitting Data..." : "Finalize Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddReport;