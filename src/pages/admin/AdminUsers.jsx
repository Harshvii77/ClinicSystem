import { useState, useEffect } from "react";
import api from "../../services/api";
import PeopleIcon from "@mui/icons-material/People";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import CloseIcon from "@mui/icons-material/Close";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const ROLE_COLORS = {
  admin: "badge-primary",
  doctor: "badge-info",
  receptionist: "badge-warning",
  patient: "badge-success",
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "patient" });
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchClinicUsers = async () => {
    try {
      const response = await api.get("/admin/users");
      setUsers(Array.isArray(response.data) ? response.data : response.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Cloud not load users.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClinicUsers();
  }, []);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name || !formData.email || !formData.password) {
      setFormError("Basic profiles require all fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/admin/users", formData);
      setIsModalOpen(false);
      setFormData({ name: "", email: "", password: "", role: "patient" });
      await fetchClinicUsers();
    } catch (err) {
      setFormError(err.response?.data?.message || "Creation failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRoleBadge = (role) => {
    const r = role?.toLowerCase();
    const className = ROLE_COLORS[r] || "badge-gray";
    return <span className={`badge ${className}`} style={{ textTransform: "capitalize" }}>{role}</span>;
  };

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading user management...</p>
      </div>
    );
  }

  return (
    <div className="admin-users-page">
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p>Total of {users.length} registered personnel</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <PersonAddIcon fontSize="small" /> 
          <span>Create User</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <WarningAmberIcon fontSize="small" />
          <span>{error}</span>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Profile Name</th>
              <th>Email Address</th>
              <th>Access Role</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ textAlign: "center", padding: "3rem" }}>
                  <div className="empty-state">
                    <p>No users found in this clinic.</p>
                  </div>
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id || user._id}>
                  <td style={{ fontWeight: 600 }}>{user.name}</td>
                  <td style={{ color: "var(--text-secondary)" }}>{user.email}</td>
                  <td>{getRoleBadge(user.role)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Personnel</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <CloseIcon fontSize="small" />
              </button>
            </div>

            {formError && (
              <div style={{ padding: "0 1.5rem" }}>
                <div className="alert alert-error">
                  <WarningAmberIcon fontSize="small" />
                  <span>{formError}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label htmlFor="name" className="form-label">Full Name</label>
                <input 
                  id="name"
                  className="form-input" 
                  placeholder="e.g. Dr. John Doe" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email" className="form-label">Email</label>
                <input 
                  id="email"
                  className="form-input" 
                  type="email" 
                  placeholder="john@clinic.com" 
                  value={formData.email} 
                  onChange={handleInputChange} 
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="password" className="form-label">Access Password</label>
                <input 
                  id="password"
                  className="form-input" 
                  type="password" 
                  placeholder="Minimum 6 characters" 
                  value={formData.password} 
                  onChange={handleInputChange} 
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="role" className="form-label">System Role</label>
                <select 
                  id="role"
                  className="form-select" 
                  value={formData.role} 
                  onChange={handleInputChange}
                >
                  <option value="patient">Patient (Visitor)</option>
                  <option value="doctor">Doctor (Clinical Access)</option>
                  <option value="receptionist">Receptionist (Queue Management)</option>
                  <option value="admin">Administrator (Full Access)</option>
                </select>
              </div>
              
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? "Provisioning..." : "Provision Access"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;