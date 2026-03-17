import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import MedicationIcon from "@mui/icons-material/Medication";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

const INITIAL_MEDICINE = { name: "", dosage: "", duration: "" };

const AddPrescription = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  
  const [medicines, setMedicines] = useState([{ ...INITIAL_MEDICINE }]);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState({ error: "", success: "" });
  const [isSaving, setIsSaving] = useState(false);

  const updateMedicineRow = (index, field, value) => {
    const list = [...medicines];
    list[index][field] = value;
    setMedicines(list);
  };

  const addNewMedicine = () => {
    setMedicines([...medicines, { ...INITIAL_MEDICINE }]);
  };

  const removeMedicineRow = (index) => {
    if (medicines.length > 1) {
      setMedicines(medicines.filter((_, i) => i !== index));
    }
  };

  const handleSubmitPrescription = async (e) => {
    e.preventDefault();
    setStatus({ error: "", success: "" });

    const filteredMedicines = medicines.filter(m => m.name.trim() !== "");
    if (filteredMedicines.length === 0) {
      setStatus({ ...status, error: "Please provide at least one medication name." });
      return;
    }

    setIsSaving(true);
    try {
      await api.post(`/prescriptions/${appointmentId}`, {
        medicines: filteredMedicines,
        notes: notes.trim()
      });
      setStatus({ error: "", success: "Electronic prescription issued successfully." });
      setTimeout(() => navigate("/doctor/queue"), 1500);
    } catch (err) {
      setStatus({ ...status, error: err.response?.data?.message || "Failed to sync with clinical records." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="prescription-page">
      <div className="page-header">
        <div>
          <h1>Issue Prescription</h1>
          <p>Electronic medical orders for appointment #{appointmentId}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/doctor/queue")}>
          <ArrowBackIcon fontSize="small" /> 
          <span>Exit to Queue</span>
        </button>
      </div>

      <div className="card" style={{ maxWidth: "800px" }}>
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

        <form onSubmit={handleSubmitPrescription}>
          <div style={{ marginBottom: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1rem", display: "flex", alignItems: "center", gap: 8 }}>
                <MedicationIcon color="primary" /> Medication List
              </h3>
              <button 
                type="button" 
                className="btn btn-sm btn-outline" 
                onClick={addNewMedicine}
              >
                <AddCircleOutlineIcon fontSize="small" /> Add Drug
              </button>
            </div>

            {medicines.map((med, index) => (
              <div key={index} className="item-container">
                <div className="form-row">
                  <div style={{ flex: 2 }}>
                    <label className="form-label">Drug Name</label>
                    <input
                      className="form-input"
                      placeholder="e.g. Amoxicillin"
                      value={med.name}
                      onChange={(e) => updateMedicineRow(index, "name", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Dosage</label>
                    <input
                      className="form-input"
                      placeholder="e.g. 1-0-1"
                      value={med.dosage}
                      onChange={(e) => updateMedicineRow(index, "dosage", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label">Duration</label>
                    <input
                      className="form-input"
                      placeholder="e.g. 7 days"
                      value={med.duration}
                      onChange={(e) => updateMedicineRow(index, "duration", e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => removeMedicineRow(index)}
                    disabled={medicines.length === 1}
                    style={{ minHeight: "38px" }}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="form-group">
            <label className="form-label">Pharmacist Instructions / Patient Notes</label>
            <textarea
              className="form-textarea"
              rows="4"
              placeholder="Detailed instructions for medication intake..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ marginTop: "2rem" }}>
            <button type="submit" className="btn btn-primary btn-block" disabled={isSaving}>
              {isSaving ? "Saving Records..." : "Issue & Save Prescription"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPrescription;