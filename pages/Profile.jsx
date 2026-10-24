/**
 * Profile page — Topics 55-60
 * Features:
 *  - View profile info
 *  - Inline edit mode with reusable FormInput components
 *  - Validation (name, phone, roomNumber)
 *  - useReducer-style multi-field form state via useState
 *  - Saves to context + localStorage
 */
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import FormInput from "../components/FormInput";
import { AppContext } from "../context/AppContext";

const HOSTEL_OPTIONS = [
  { value: "", label: "Select Hostel" },
  { value: "Marco Polo", label: "Marco Polo" },
  { value: "Armstrong", label: "Armstrong" },
  { value: "Alfred Nobel", label: "Alfred Nobel" },
  { value: "Archimedes", label: "Archimedes" },
  { value: "Pie A", label: "Pie A" },
  { value: "Pie B", label: "Pie B" },
  { value: "Columbus", label: "Columbus" },
  { value: "Vasco", label: "Vasco" },
];

/** Validation rules for the profile edit form */
function validateProfile(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name cannot be empty";
  if (!form.roomNumber.trim()) errors.roomNumber = "Room number is required";
  if (!form.hostel) errors.hostel = "Please select a hostel";
  if (!form.phone.trim()) {
    errors.phone = "Phone number is required";
  } else if (!/^\d{10}$/.test(form.phone.trim())) {
    errors.phone = "Must be a 10-digit number";
  }
  return errors;
}

function Profile() {
  const { student, setStudent, clearCart, orders, showToast } = useContext(AppContext);
  const navigate = useNavigate();

  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(student || {});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const logout = () => {
    localStorage.removeItem("student");
    setStudent(null);
    clearCart();
    navigate("/");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear error on change (controlled input pattern)
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleEditStart = () => {
    setForm(student);
    setErrors({});
    setEditMode(true);
  };

  const handleCancel = () => {
    setForm(student);
    setErrors({});
    setEditMode(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const newErrors = validateProfile(form);
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Simulate async save (demonstrates async/await pattern)
    setSaving(true);
    await new Promise((res) => setTimeout(res, 600));
    setSaving(false);

    setStudent(form);
    setEditMode(false);
    showToast("Profile updated successfully! ✅", "success");
  };

  const totalSpent = orders.reduce((t, o) => t + o.total, 0);
  const avgOrder = orders.length > 0 ? Math.round(totalSpent / orders.length) : 0;
  const initial = student?.name?.charAt(0)?.toUpperCase() || "?";

  return (
    <>
      <Navbar />

      <main className="page-container">
        <h1 className="page-title">My Profile 👤</h1>

        <div className="profile-layout">
          {/* Profile Card */}
          <div className="card profile-card">
            <div className="profile-avatar">{initial}</div>
            <h2 className="profile-name">{student?.name}</h2>
            <p className="profile-roll">Roll No: {student?.rollNumber}</p>

            {/* ── View Mode ── */}
            {!editMode && (
              <>
                <div className="profile-details">
                  {[
                    { icon: "🏠", label: "Hostel", value: student?.hostel },
                    { icon: "🚪", label: "Room", value: student?.roomNumber },
                    { icon: "📞", label: "Phone", value: student?.phone },
                  ].map(({ icon, label, value }) => (
                    <div key={label} className="profile-detail-row">
                      <span className="profile-detail-icon">{icon}</span>
                      <div>
                        <span className="profile-detail-label">{label}</span>
                        <strong className="profile-detail-value">{value}</strong>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  id="edit-profile-btn"
                  className="btn-outline btn--full"
                  onClick={handleEditStart}
                  style={{ marginBottom: "10px" }}
                >
                  ✏️ Edit Profile
                </button>
                <button className="btn-danger btn--full" onClick={logout}>
                  🚪 Logout
                </button>
              </>
            )}

            {/* ── Edit Mode ── */}
            {editMode && (
              <form
                onSubmit={handleSave}
                noValidate
                className="profile-edit-form"
                aria-label="Edit profile form"
              >
                {/* Name */}
                <FormInput
                  id="edit-name"
                  label="Full Name"
                  name="name"
                  value={form.name || ""}
                  onChange={handleChange}
                  placeholder="Your full name"
                  error={errors.name}
                  icon="👤"
                  required
                />

                {/* Hostel (select) */}
                <FormInput
                  id="edit-hostel"
                  label="Hostel"
                  type="select"
                  name="hostel"
                  value={form.hostel || ""}
                  onChange={handleChange}
                  options={HOSTEL_OPTIONS}
                  error={errors.hostel}
                  icon="🏠"
                  required
                />

                {/* Room Number */}
                <FormInput
                  id="edit-room"
                  label="Room Number"
                  name="roomNumber"
                  value={form.roomNumber || ""}
                  onChange={handleChange}
                  placeholder="e.g. 204"
                  error={errors.roomNumber}
                  icon="🚪"
                  required
                />

                {/* Phone */}
                <FormInput
                  id="edit-phone"
                  label="Phone Number"
                  type="tel"
                  name="phone"
                  value={form.phone || ""}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  error={errors.phone}
                  icon="📞"
                  required
                />

                <div className="edit-form-actions">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <span className="saving-indicator">Saving…</span>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Stats */}
          <div className="profile-right">
            <div className="card profile-stats">
              <h2>Your Stats</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon">📦</span>
                  <strong>{orders.length}</strong>
                  <span>Total Orders</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">💰</span>
                  <strong>₹{totalSpent}</strong>
                  <span>Total Spent</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">🧾</span>
                  <strong>₹{avgOrder}</strong>
                  <span>Avg Order</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">⭐</span>
                  <strong>{orders.length > 0 ? "Active" : "New"}</strong>
                  <span>Member Status</span>
                </div>
              </div>
            </div>

            {orders.length > 0 && (
              <div className="card profile-recent">
                <h2>Recent Orders</h2>
                {orders.slice(0, 3).map((order) => (
                  <div key={order.id} className="recent-order-row">
                    <div>
                      <strong>#{order.id.slice(-6)}</strong>
                      <p>{order.date}</p>
                    </div>
                    <div className="recent-order-right">
                      <span className="status-badge status-badge--sm">
                        {order.status}
                      </span>
                      <strong>₹{order.total}</strong>
                    </div>
                  </div>
                ))}
                <button className="btn-link" onClick={() => navigate("/orders")}>
                  View all orders →
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

export default Profile;