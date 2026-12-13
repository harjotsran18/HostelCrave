import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { refreshOrderStatuses } from "../services/api";

const STATUS_STEPS = ["Confirmed", "Preparing", "On the Way", "Delivered"];

export function getStatusIndex(status = "") {
  if (status.includes("Confirmed")) return 0;
  if (status.includes("Preparing")) return 1;
  if (status.includes("Way")) return 2;
  if (status.includes("Delivered")) return 3;
  return 1;
}

function Orders() {
  const { orders, setOrders, showToast } = useContext(AppContext);
  const navigate = useNavigate();
  const [refreshing, setRefreshing] = useState(false);
  const refreshControllerRef = useRef(null);

  useEffect(() => {
    return () => refreshControllerRef.current?.abort();
  }, []);

  const totalSpent = useMemo(
    () => orders.reduce((t, o) => t + o.total, 0),
    [orders]
  );

  const handleRefreshStatuses = useCallback(async () => {
    if (orders.length === 0) return;

    refreshControllerRef.current?.abort();
    const controller = new AbortController();
    refreshControllerRef.current = controller;

    setRefreshing(true);
    try {
      const updated = await refreshOrderStatuses(orders, { signal: controller.signal });
      setOrders(updated);
      showToast("Order statuses updated! 📦", "success");
    } catch (err) {
      if (err.name === "AbortError") return;
      showToast("Failed to refresh order statuses", "error");
    } finally {
      if (!controller.signal.aborted) {
        setRefreshing(false);
      }
    }
  }, [orders, setOrders, showToast]);

  return (
    <main className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Orders 📦</h1>
        {orders.length > 0 && (
          <div className="orders-stats">
            <div className="orders-stat-chip">
              <span>📦</span> {orders.length} order{orders.length !== 1 ? "s" : ""}
            </div>
            <div className="orders-stat-chip">
              <span>💰</span> ₹{totalSpent} spent
            </div>
            <button
              type="button"
              className="btn-outline btn-refresh-orders"
              onClick={handleRefreshStatuses}
              disabled={refreshing}
            >
              {refreshing ? "Refreshing..." : "↻ Refresh Status"}
            </button>
          </div>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="empty-state empty-state--lg">
          <span className="empty-state__icon" aria-hidden="true">📦</span>
          <h3>No orders yet</h3>
          <p>Your order history will appear here once you place an order.</p>
          <button type="button" className="btn-primary" onClick={() => navigate("/home")}>
            Order Food
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const statusIndex = getStatusIndex(order.status);
            return (
              <article className="card order-card" key={order.id}>
                <div className="order-header">
                  <div>
                    <h3>Order #{(order.id || "").slice(-8)}</h3>
                    <p className="order-date">{order.date}</p>
                  </div>
                  <div className="order-header-right">
                    <span className="status-badge">{order.status}</span>
                    {order.payment && <span className="payment-badge">{order.payment}</span>}
                  </div>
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
                  <span className="delivery-pill">
                    📍 {order.student?.hostel}, Room {order.student?.roomNumber}
                  </span>
                  <div className="order-footer-actions">
                    <span className="order-total">
                      Total: <strong>₹{order.total}</strong>
                    </span>
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      View Receipt →
                    </button>
                  </div>
                </div>

                <div className="tracking">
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

                <div className="tracking-progress">
                  <div
                    className="tracking-progress__bar"
                    style={{
                      width: `${((statusIndex + 1) / STATUS_STEPS.length) * 100}%`,
                    }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Orders;
