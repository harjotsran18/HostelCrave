import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";

function Profile() {
  const { student, setStudent, clearCart, orders } = useContext(AppContext);
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("student");
    setStudent(null);
    clearCart();
    navigate("/");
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
            <div className="profile-avatar">
              {initial}
            </div>
            <h2 className="profile-name">{student?.name}</h2>
            <p className="profile-roll">Roll No: {student?.rollNumber}</p>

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

            <button className="btn-danger btn--full" onClick={logout}>
              🚪 Logout
            </button>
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
                      <span className="status-badge status-badge--sm">{order.status}</span>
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