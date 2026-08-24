import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";

const STATUS_STEPS = ["Confirmed", "Preparing", "On the Way", "Delivered"];

function getStatusIndex(status) {
  if (status.includes("Confirmed")) return 0;
  if (status.includes("Preparing")) return 1;
  if (status.includes("Way")) return 2;
  if (status.includes("Delivered")) return 3;
  return 1;
}

function Orders() {
  const { orders } = useContext(AppContext);
  const navigate = useNavigate();

  const totalSpent = orders.reduce((t, o) => t + o.total, 0);

  return (
    <>
      <Navbar />

      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">My Orders 📦</h1>
          {orders.length > 0 && (
            <div className="orders-stats">
              <div className="orders-stat-chip">
                <span>📦</span> {orders.length} orders
              </div>
              <div className="orders-stat-chip">
                <span>💰</span> ₹{totalSpent} spent
              </div>
            </div>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="empty-state empty-state--lg">
            <span className="empty-state__icon">📦</span>
            <h3>No orders yet</h3>
            <p>Your order history will appear here once you place an order.</p>
            <button className="btn-primary" onClick={() => navigate("/home")}>
              Order Food
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const statusIndex = getStatusIndex(order.status);
              return (
                <div className="card order-card" key={order.id}>
                  <div className="order-header">
                    <div>
                      <h3>Order #{order.id.slice(-8)}</h3>
                      <p className="order-date">{order.date}</p>
                    </div>
                    <div className="order-header-right">
                      <span className="status-badge">{order.status}</span>
                      {order.payment && (
                        <span className="payment-badge">{order.payment}</span>
                      )}
                    </div>
                  </div>

                  {/* Items */}
                  <div className="order-items">
                    {order.items.map((item) => (
                      <div key={item.id} className="order-item-row">
                        <span className="order-item-emoji">{item.image}</span>
                        <span className="order-item-name">{item.name}</span>
                        <span className="order-item-qty">× {item.quantity}</span>
                        <span className="order-item-price">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery */}
                  <div className="order-delivery-row">
                    <span className="delivery-pill">
                      📍 {order.student?.hostel}, Room {order.student?.roomNumber}
                    </span>
                    <span className="order-total">Total: <strong>₹{order.total}</strong></span>
                  </div>

                  {/* Live Tracking */}
                  <div className="tracking">
                    {STATUS_STEPS.map((s, i) => (
                      <div key={s} className="tracking-item">
                        <div
                          className={`tracking-step ${i <= statusIndex ? "tracking-step--done" : ""} ${i === statusIndex ? "tracking-step--active" : ""}`}
                        >
                          <div className="tracking-dot">
                            {i < statusIndex ? "✓" : ["✓", "🍳", "🛵", "📦"][i]}
                          </div>
                          <span>{s}</span>
                        </div>
                        {i < STATUS_STEPS.length - 1 && (
                          <div className={`tracking-connector ${i < statusIndex ? "tracking-connector--done" : ""}`} />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Progress Bar */}
                  <div className="tracking-progress">
                    <div
                      className="tracking-progress__bar"
                      style={{ width: `${((statusIndex + 1) / STATUS_STEPS.length) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}

export default Orders;