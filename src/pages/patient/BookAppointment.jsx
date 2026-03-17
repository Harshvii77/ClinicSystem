import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

const TIME_SLOTS = [
  "09:00-09:15", "09:15-09:30", "09:30-09:45", "09:45-10:00",
  "10:00-10:15", "10:15-10:30", "10:30-10:45", "10:45-11:00",
  "11:00-11:15", "11:15-11:30", "11:30-11:45", "11:45-12:00",
  "12:00-12:15", "12:15-12:30", "14:00-14:15", "14:15-14:30",
  "14:30-14:45", "14:45-15:00", "15:00-15:15", "15:15-15:30",
  "15:30-15:45", "15:45-16:00", "16:00-16:15", "16:15-16:30",
  "16:30-16:45", "16:45-17:00",
];

const BookAppointment = () => {
  const [formData, setFormData] = useState({ date: "", timeSlot: "" });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const navigate = useNavigate();
  const todayDate = new Date().toISOString().split("T")[0];

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (!formData.date || !formData.timeSlot) {
      setStatus({ type: "error", message: "Both date and time slot are required." });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/appointments", { 
        appointmentDate: formData.date, 
        timeSlot: formData.timeSlot 
      });
      setStatus({ type: "success", message: "Your appointment has been successfully booked!" });
      setTimeout(() => navigate("/appointments"), 2000);
    } catch (err) {
      setStatus({ 
        type: "error", 
        message: err.response?.data?.message || "Something went wrong during booking." 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="book-appointment-page">
      <div className="page-header">
        <div>
          <h1>Book Appointment</h1>
          <p>Request a new consultation with our medical team</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: "560px" }}>
        {status.message && (
          <div className={`alert alert-${status.type}`}>
            {status.type === "error" ? <WarningAmberIcon fontSize="small" /> : <CheckCircleOutlineIcon fontSize="small" />}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="date" className="form-label">Consultation Date</label>
            <input 
              type="date" 
              id="date"
              className="form-input" 
              min={todayDate} 
              value={formData.date} 
              onChange={handleInputChange}
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeSlot" className="form-label">Available Time Slot</label>
            <select 
              id="timeSlot"
              className="form-select" 
              value={formData.timeSlot} 
              onChange={handleInputChange}
              required
            >
              <option value="">Choose a slot...</option>
              {TIME_SLOTS.map(slot => (
                <option key={slot} value={slot}>
                  {slot.replace("-", " – ")}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: "2rem" }}>
            <button 
              type="submit" 
              className="btn btn-primary btn-block" 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Processing..." : "Confirm Appointment"}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary btn-block" 
              style={{ marginTop: "0.75rem" }}
              onClick={() => navigate("/appointments")}
              disabled={isSubmitting}
            >
              Discard and Go Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;