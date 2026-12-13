import { useCallback, useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FormInput from "../components/FormInput";
import { AppContext } from "../context/AppContext";
import { HOSTEL_OPTIONS, validateProfileForm } from "../utils/validation";

function Profile() {
  const { student, setStudent, clearCart, orders, showToast } = useContext(AppContext);
  const navigate = useNavigate();

  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(student || {});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem("student");
    setStudent(null);
    clearCart();
    navigate("/");
  }, [setStudent, clearCart, navigate]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
  }, []);

  const handleEditStart = useCallback(() => {
    setForm(student || {});
    setErrors({});
    setEditMode(true);
  }, [student]);

  const handleCancel = useCallback(() => {
    setForm(student || {});
    setErrors({});
    setEditMode(false);
  }, [student]);

  const handleSave = useCallback(
    async (e) => {
      e.preventDefault();
      const newErrors = validateProfileForm(form);
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      setSaving(true);
      await new Promise((res) => setTimeout(res, 450));
      setSaving(false);

      setStudent({
        ...form,
        name: form.name.trim(),
        roomNumber: form.roomNumber.trim(),
        phone: form.phone.trim(),
      });
      setEditMode(false);
      showToast("Profile updated successfully! ✅", "success");
    },
    [form, setStudent, showToast]
  );

  const { totalSpent, avgOrder, initial } = useMemo(() => {
    const spent = orders.reduce((t, o) => t + o.total, 0);
    const avg = orders.length > 0 ? Math.round(spent / orders.length) : 0;
    const init = student?.name?.charAt(0)?.toUpperCase() || "?";
    return { totalSpent: spent, avgOrder: avg, initial: init };
  }, [orders, student]);

  if (!student) {
    return (
      <main className="page-container">
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">👤</span>
          <h3>Please log in first</h3>
          <p>Enter your student details to view and manage your profile.</p>
          <button type="button" className="btn-primary" onClick={() => navigate("/")}>
            Go to Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container">
      <h1 className="page-title">My Profile 👤</h1>

      <div className="profile-layout">
        <section className="card profile-card" aria-label="Student profile">
          <div className="profile-avatar">{initial}</div>
          <h2 className="profile-name">{student?.name}</h2>
          <p className="profile-roll">Roll No: {student?.rollNumber}</p>

          {!editMode && (
            <>
              <div className="profile-details">
                {[
                  { icon: "🏠", label: "Hostel", value: student?.hostel },
                  { icon: "🚪", label: "Room", value: student?.roomNumber },
                  { icon: "📞", label: "Phone", value: student?.phone },
                ].map(({ icon, label, value }) => (
                  <div key={label} className="profile-detail-row">
                    <span className="profile-detail-icon" aria-hidden="true">{icon}</span>
                    <div>
                      <span className="profile-detail-label">{label}</span>
                      <strong className="profile-detail-value">{value}</strong>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                id="edit-profile-btn"
                className="btn-outline btn--full"
                onClick={handleEditStart}
                style={{ marginBottom: "10px" }}
              >
                ✏️ Edit Profile
              </button>
              <button type="button" className="btn-danger btn--full" onClick={logout}>
                🚪 Logout
              </button>
            </>
          )}

          {editMode && (
            <form
              onSubmit={handleSave}
              noValidate
              className="profile-edit-form"
              aria-label="Edit profile form"
            >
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
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? <span className="saving-indicator">Saving…</span> : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </section>

        <div className="profile-right">
          <section className="card profile-stats" aria-label="Order statistics">
            <h2>Your Stats</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">📦</span>
                <strong>{orders.length}</strong>
                <span>Total Orders</span>
              </div>
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">💰</span>
                <strong>₹{totalSpent}</strong>
                <span>Total Spent</span>
              </div>
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">🧾</span>
                <strong>₹{avgOrder}</strong>
                <span>Avg Order</span>
              </div>
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">⭐</span>
                <strong>{orders.length > 0 ? "Active" : "New"}</strong>
                <span>Member Status</span>
              </div>
            </div>
          </section>

          {orders.length > 0 && (
            <section className="card profile-recent" aria-label="Recent orders">
              <h2>Recent Orders</h2>
              {orders.slice(0, 3).map((order) => (
                <div key={order.id} className="recent-order-row">
                  <div>
                    <strong>#{order.id.slice(-6)}</strong>
                    <p>{order.date}</p>
                  </div>
                  <div className="recent-order-right">
                    <span className="status-badge status-badge--sm">{order.status}</span>
                    <strong>₹{order.total}</strong>
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="btn-link"
                onClick={() => navigate("/orders")}
              >
                View all orders →
              </button>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export default Profile;
