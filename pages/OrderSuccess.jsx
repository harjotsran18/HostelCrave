import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function OrderSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;

  const [countdown, setCountdown] = useState(30);

  // Countdown for estimated arrival
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 60000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon">
          <span>✓</span>
        </div>
        <div className="success-confetti" aria-hidden="true">
          {["🎉", "🍕", "🎊", "🍔", "🎉"].map((e, i) => (
            <span key={i} className="confetti-piece" style={{ "--i": i }}>{e}</span>
          ))}
        </div>

        <h1>Order Confirmed! 🎉</h1>
        <p>Your order has been placed successfully.</p>

        {order && (
          <div className="success-details">
            <div className="success-info-row">
              <span>Order ID</span>
              <strong>{order.id}</strong>
            </div>
            <div className="success-info-row">
              <span>Payment</span>
              <strong>{order.payment}</strong>
            </div>
            <div className="success-info-row">
              <span>Total Paid</span>
              <strong>₹{order.total}</strong>
            </div>
            <div className="success-info-row">
              <span>Delivery To</span>
              <strong>{order.student?.hostel}, Room {order.student?.roomNumber}</strong>
            </div>
          </div>
        )}

        <div className="success-eta">
          <span className="eta-icon">⏱️</span>
          <div>
            <strong>Estimated Delivery</strong>
            <p>20 – 35 minutes</p>
          </div>
        </div>

        {/* Mini Tracking */}
        <div className="success-track">
          <div className="track-step track-step--done">
            <div className="track-dot">✓</div>
            <span>Confirmed</span>
          </div>
          <div className="track-line track-line--done" />
          <div className="track-step track-step--active">
            <div className="track-dot">🍳</div>
            <span>Preparing</span>
          </div>
          <div className="track-line" />
          <div className="track-step">
            <div className="track-dot">🛵</div>
            <span>On the Way</span>
          </div>
          <div className="track-line" />
          <div className="track-step">
            <div className="track-dot">📦</div>
            <span>Delivered</span>
          </div>
        </div>

        <div className="success-buttons">
          <button className="btn-primary" onClick={() => navigate("/orders")}>
            📦 Track Order
          </button>
          <button className="btn-outline" onClick={() => navigate("/home")}>
            🍔 Order More
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;