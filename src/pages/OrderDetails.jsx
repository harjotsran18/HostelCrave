import { useContext, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { getStatusIndex } from "./Orders";

const STATUS_STEPS = ["Confirmed", "Preparing", "On the Way", "Delivered"];

function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders } = useContext(AppContext);

  const order = useMemo(
    () => orders.find((o) => o.id === orderId) || null,
    [orders, orderId]
  );

  if (!order) {
    return (
      <main className="page-container">
        <button type="button" className="back-btn" onClick={() => navigate("/orders")}>
          ← Back to My Orders
        </button>
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">🧾</span>
          <h3>Order not found</h3>
          <p>We could not find an order matching ID {orderId}.</p>
          <button type="button" className="btn-primary" onClick={() => navigate("/orders")}>
            View All Orders
          </button>
        </div>
      </main>
    );
  }

  const statusIndex = getStatusIndex(order.status);

  return (
    <main className="page-container">
      <button type="button" className="back-btn" onClick={() => navigate("/orders")}>
        ← Back to My Orders
      </button>

      <article className="card order-card order-details-card">
        <div className="order-header">
          <div>
            <h1>Order #{order.id}</h1>
            <p className="order-date">Placed on {order.date}</p>
          </div>
          <div className="order-header-right">
            <span className="status-badge">{order.status}</span>
            {order.payment && <span className="payment-badge">{order.payment}</span>}
          </div>
        </div>

        <div className="tracking" style={{ marginBottom: "16px" }}>
          {STATUS_STEPS.map((s, i) => (
            <div key={s} className="tracking-item">
              <div
                className={`tracking-step ${
                  i <= statusIndex ? "tracking-step--done" : ""
                } ${i === statusIndex ? "tracking-step--active" : ""}`}
              >
                <div className="tracking-dot">
                  {i < statusIndex ? "✓" : ["✓", "🍳", "🛵", "📦"][i]}
                </div>
                <span>{s}</span>
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div
                  className={`tracking-connector ${
                    i < statusIndex ? "tracking-connector--done" : ""
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="order-items">
          {(order.items || []).map((item) => (
            <div key={item.id} className="order-item-row">
              <span className="order-item-emoji" aria-hidden="true">{item.image}</span>
              <span className="order-item-name">{item.name}</span>
              <span className="order-item-qty">× {item.quantity}</span>
              <span className="order-item-price">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="order-delivery-row">
          <div>
            <span className="delivery-pill">
              📍 {order.student?.hostel}, Room {order.student?.roomNumber}
            </span>
            {order.deliveryNotes && (
              <p className="order-date" style={{ marginTop: "8px" }}>
                📝 Note: {order.deliveryNotes}
              </p>
            )}
          </div>
          <span className="order-total">
            Total Paid: <strong>₹{order.total}</strong>
          </span>
        </div>
      </article>
    </main>
  );
}

export default OrderDetails;
