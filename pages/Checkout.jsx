import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";

const STEPS = ["Details", "Payment", "Confirm"];
const COUPONS = {
  HOSTEL50: { discount: 50, label: "₹50 flat off" },
  FIRSTORDER: { discount: 0, pct: 0.2, label: "20% off" },
  CHAI10: { discount: 0, pct: 0.1, label: "10% off beverages" },
};

function Checkout() {
  const { student, cart, cartTotal, setOrders, clearCart, showToast } = useContext(AppContext);
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [payment, setPayment] = useState("UPI");
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const deliveryFee = 50;
  const gst = Math.round(cartTotal * 0.05);

  const couponDiscount = (() => {
    if (!appliedCoupon) return 0;
    const c = COUPONS[appliedCoupon];
    if (c.discount) return c.discount;
    if (c.pct) return Math.round(cartTotal * c.pct);
    return 0;
  })();

  const finalTotal = Math.max(0, cartTotal + deliveryFee + gst - couponDiscount);

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (COUPONS[code]) {
      setAppliedCoupon(code);
      showToast(`Coupon applied! ${COUPONS[code].label} 🎉`, "success");
    } else {
      showToast("Invalid coupon code", "error");
    }
  };

  const placeOrder = () => {
    if (cart.length === 0) {
      showToast("Your cart is empty", "error");
      return;
    }

    const newOrder = {
      id: "HC" + Date.now(),
      items: cart,
      total: finalTotal,
      status: "Order Confirmed",
      date: new Date().toLocaleString(),
      student,
      payment,
      coupon: appliedCoupon,
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    navigate("/success", { state: { order: newOrder } });
  };

  if (!student) {
    return (
      <>
        <Navbar />
        <main className="page-container">
          <div className="empty-state">
            <span className="empty-state__icon">👤</span>
            <h3>Please log in first</h3>
            <button className="btn-primary" onClick={() => navigate("/")}>Go to Login</button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="page-container">
        <h1 className="page-title">Checkout</h1>

        {/* Step Indicator */}
        <div className="step-indicator">
          {STEPS.map((s, i) => (
            <div key={s} className={`step ${i <= step ? "step--active" : ""} ${i < step ? "step--done" : ""}`}>
              <div className="step__circle">
                {i < step ? "✓" : i + 1}
              </div>
              <span className="step__label">{s}</span>
              {i < STEPS.length - 1 && <div className="step__line" />}
            </div>
          ))}
        </div>

        <div className="checkout-grid">
          {/* Left Column */}
          <div className="checkout-left">
            {/* Step 0: Delivery Details */}
            <div className={`card checkout-card ${step !== 0 ? "checkout-card--collapsed" : ""}`}>
              <div className="checkout-card__header" onClick={() => setStep(0)} role="button" tabIndex={0}>
                <h2><span>📍</span> Delivery Details</h2>
                {step !== 0 && <span className="collapse-icon">▾</span>}
              </div>
              {step === 0 && (
                <div className="checkout-card__body">
                  <div className="delivery-info">
                    <div className="delivery-info__item">
                      <span>👤</span>
                      <div>
                        <strong>{student.name}</strong>
                        <p>Roll No: {student.rollNumber}</p>
                      </div>
                    </div>
                    <div className="delivery-info__item">
                      <span>🏠</span>
                      <div>
                        <strong>{student.hostel} — Room {student.roomNumber}</strong>
                        <p>📞 {student.phone}</p>
                      </div>
                    </div>
                  </div>
                  <button className="btn-primary" onClick={() => setStep(1)}>
                    Continue to Payment →
                  </button>
                </div>
              )}
            </div>

            {/* Step 1: Payment + Coupon */}
            <div className={`card checkout-card ${step < 1 ? "checkout-card--disabled" : ""} ${step !== 1 ? "checkout-card--collapsed" : ""}`}>
              <div className="checkout-card__header" onClick={() => step >= 1 && setStep(1)} role="button" tabIndex={0}>
                <h2><span>💳</span> Payment & Coupon</h2>
                {step > 1 && <span className="collapse-icon">▾</span>}
              </div>
              {step === 1 && (
                <div className="checkout-card__body">
                  <h3>Payment Method</h3>
                  <div className="payment-options">
                    {[
                      { id: "UPI", icon: "📲", label: "UPI", sub: "PhonePe, GPay, Paytm" },
                      { id: "Card", icon: "💳", label: "Card", sub: "Debit / Credit card" },
                      { id: "Cash on Delivery", icon: "💵", label: "Cash on Delivery", sub: "Pay when delivered" },
                    ].map(({ id, icon, label, sub }) => (
                      <label
                        key={id}
                        className={`payment-option ${payment === id ? "payment-option--selected" : ""}`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          checked={payment === id}
                          onChange={() => setPayment(id)}
                        />
                        <span className="payment-icon">{icon}</span>
                        <div>
                          <strong>{label}</strong>
                          <span>{sub}</span>
                        </div>
                      </label>
                    ))}
                  </div>

                  <h3 style={{ marginTop: "20px" }}>Coupon Code</h3>
                  <div className="coupon-box">
                    <input
                      id="coupon-input"
                      placeholder="Enter coupon code"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                      disabled={!!appliedCoupon}
                    />
                    {appliedCoupon ? (
                      <button className="btn-outline" onClick={() => { setAppliedCoupon(null); setCoupon(""); }}>
                        Remove
                      </button>
                    ) : (
                      <button className="btn-primary" onClick={applyCoupon}>Apply</button>
                    )}
                  </div>
                  <p className="coupon-hint">
                    Try: <button className="inline-code" onClick={() => setCoupon("HOSTEL50")}>HOSTEL50</button>,{" "}
                    <button className="inline-code" onClick={() => setCoupon("FIRSTORDER")}>FIRSTORDER</button>
                  </p>
                  {appliedCoupon && (
                    <div className="coupon-applied">
                      ✅ {COUPONS[appliedCoupon].label} applied — saving ₹{couponDiscount}!
                    </div>
                  )}

                  <button className="btn-primary" style={{ marginTop: "20px" }} onClick={() => setStep(2)}>
                    Review Order →
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Confirm */}
            <div className={`card checkout-card ${step < 2 ? "checkout-card--disabled" : ""}`}>
              <div className="checkout-card__header">
                <h2><span>✅</span> Order Summary</h2>
              </div>
              {step === 2 && (
                <div className="checkout-card__body">
                  <div className="order-items-list">
                    {cart.map((item) => (
                      <div key={item.id} className="order-review-item">
                        <span>{item.image}</span>
                        <span className="order-review-name">{item.name} × {item.quantity}</span>
                        <span>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="order-review-note">
                    📍 Delivering to <strong>{student.hostel}, Room {student.roomNumber}</strong> via <strong>{payment}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Bill Card */}
          <div className="bill-sidebar">
            <div className="card bill-card">
              <h2>Price Details</h2>
              <div className="bill-row">
                <span>Item Total</span>
                <span>₹{cartTotal}</span>
              </div>
              <div className="bill-row">
                <span>Delivery Fee</span>
                <span>₹{deliveryFee}</span>
              </div>
              <div className="bill-row">
                <span>GST (5%)</span>
                <span>₹{gst}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="bill-row bill-row--discount">
                  <span>Coupon ({appliedCoupon})</span>
                  <span>−₹{couponDiscount}</span>
                </div>
              )}
              <hr className="bill-divider" />
              <div className="bill-row bill-row--total">
                <strong>Total</strong>
                <strong>₹{finalTotal}</strong>
              </div>
              {couponDiscount > 0 && (
                <div className="bill-savings">🎉 You save ₹{couponDiscount} with this coupon!</div>
              )}

              {step === 2 && (
                <button className="btn-primary btn--full" style={{ marginTop: "16px" }} onClick={placeOrder}>
                  Place Order 🍔
                </button>
              )}
              {step < 2 && (
                <div className="bill-note">Complete the steps above to place your order</div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default Checkout;