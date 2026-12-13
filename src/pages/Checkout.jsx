import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import FormInput from "../components/FormInput";
import { AppContext } from "../context/AppContext";
import { submitOrder } from "../services/api";
import { COUPONS, calculateBill, evaluateCoupon } from "../utils/billing";
import { validateCouponInput, validateDeliveryNotes } from "../utils/validation";

const STEPS = ["Details", "Payment", "Confirm"];

function Checkout() {
  const { student, cart, cartTotal, setOrders, clearCart, showToast } = useContext(AppContext);
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [payment, setPayment] = useState("UPI");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [notesError, setNotesError] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submitControllerRef = useRef(null);

  useEffect(() => {
    return () => submitControllerRef.current?.abort();
  }, []);

  const bill = useMemo(
    () => calculateBill(cartTotal, appliedCoupon, cart.length > 0),
    [cartTotal, appliedCoupon, cart.length]
  );

  const handleNotesChange = useCallback((e) => {
    const value = e.target.value;
    setDeliveryNotes(value);
    setNotesError(validateDeliveryNotes(value));
  }, []);

  const handleProceedToPayment = useCallback(() => {
    const err = validateDeliveryNotes(deliveryNotes);
    if (err) {
      setNotesError(err);
      return;
    }
    setStep(1);
  }, [deliveryNotes]);

  const applyCoupon = useCallback(() => {
    const formatError = validateCouponInput(coupon);
    if (formatError) {
      setCouponError(formatError);
      showToast(formatError, "error");
      return;
    }

    const result = evaluateCoupon(coupon, cartTotal);
    if (result.valid) {
      setAppliedCoupon(result.code);
      setCouponError("");
      showToast(`Coupon applied! ${result.coupon.label} 🎉`, "success");
    } else {
      setCouponError(result.error);
      showToast(result.error, "error");
    }
  }, [coupon, cartTotal, showToast]);

  const placeOrder = useCallback(async () => {
    if (cart.length === 0) {
      showToast("Your cart is empty", "error");
      return;
    }

    submitControllerRef.current?.abort();
    const controller = new AbortController();
    submitControllerRef.current = controller;

    setSubmitting(true);
    try {
      const createdOrder = await submitOrder(
        {
          items: cart,
          total: bill.finalTotal,
          student,
          payment,
          coupon: appliedCoupon,
          deliveryNotes: deliveryNotes.trim(),
        },
        { signal: controller.signal }
      );

      setOrders((prev) => [createdOrder, ...prev]);
      clearCart();
      navigate("/success", { state: { order: createdOrder } });
    } catch (err) {
      if (err.name === "AbortError") return;
      showToast(err.message || "Could not place order. Please try again.", "error");
    } finally {
      if (!controller.signal.aborted) {
        setSubmitting(false);
      }
    }
  }, [
    cart,
    bill.finalTotal,
    student,
    payment,
    appliedCoupon,
    deliveryNotes,
    setOrders,
    clearCart,
    navigate,
    showToast,
  ]);

  if (!student) {
    return (
      <main className="page-container">
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">👤</span>
          <h3>Please log in first</h3>
          <button type="button" className="btn-primary" onClick={() => navigate("/")}>
            Go to Login
          </button>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="page-container">
        <div className="empty-state empty-state--lg">
          <span className="empty-state__icon" aria-hidden="true">🛒</span>
          <h3>Your cart is empty</h3>
          <p>Add some campus favourites before checking out.</p>
          <button type="button" className="btn-primary" onClick={() => navigate("/home")}>
            Explore Outlets
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container">
      <h1 className="page-title">Checkout</h1>

      <div className="step-indicator">
        {STEPS.map((s, i) => (
          <div
            key={s}
            className={`step ${i <= step ? "step--active" : ""} ${i < step ? "step--done" : ""}`}
          >
            <div className="step__circle">{i < step ? "✓" : i + 1}</div>
            <span className="step__label">{s}</span>
            {i < STEPS.length - 1 && <div className="step__line" />}
          </div>
        ))}
      </div>

      <div className="checkout-grid">
        <section className="checkout-left" aria-label="Checkout steps">
          <div className={`card checkout-card ${step !== 0 ? "checkout-card--collapsed" : ""}`}>
            <div
              className="checkout-card__header"
              onClick={() => setStep(0)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setStep(0);
                }
              }}
            >
              <h2>
                <span>📍</span> Delivery Details
              </h2>
              {step !== 0 && <span className="collapse-icon">▾</span>}
            </div>
            {step === 0 && (
              <div className="checkout-card__body">
                <div className="delivery-info">
                  <div className="delivery-info__item">
                    <span aria-hidden="true">👤</span>
                    <div>
                      <strong>{student.name}</strong>
                      <p>Roll No: {student.rollNumber}</p>
                    </div>
                  </div>
                  <div className="delivery-info__item">
                    <span aria-hidden="true">🏠</span>
                    <div>
                      <strong>
                        {student.hostel} — Room {student.roomNumber}
                      </strong>
                      <p>📞 {student.phone}</p>
                    </div>
                  </div>
                </div>

                <FormInput
                  id="delivery-notes"
                  label="Delivery Instructions (Optional)"
                  type="textarea"
                  name="deliveryNotes"
                  rows={2}
                  maxLength={125}
                  placeholder="e.g. Call on arrival at hostel gate"
                  value={deliveryNotes}
                  onChange={handleNotesChange}
                  error={notesError}
                />

                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleProceedToPayment}
                >
                  Continue to Payment →
                </button>
              </div>
            )}
          </div>

          <div
            className={`card checkout-card ${step < 1 ? "checkout-card--disabled" : ""} ${
              step !== 1 ? "checkout-card--collapsed" : ""
            }`}
          >
            <div
              className="checkout-card__header"
              onClick={() => step >= 1 && setStep(1)}
              role="button"
              tabIndex={step >= 1 ? 0 : -1}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && step >= 1) {
                  e.preventDefault();
                  setStep(1);
                }
              }}
            >
              <h2>
                <span>💳</span> Payment & Coupon
              </h2>
              {step > 1 && <span className="collapse-icon">▾</span>}
            </div>
            {step === 1 && (
              <div className="checkout-card__body">
                <h3>Payment Method</h3>
                <div className="payment-options">
                  {[
                    { id: "UPI", icon: "📲", label: "UPI", sub: "PhonePe, GPay, Paytm" },
                    { id: "Card", icon: "💳", label: "Card", sub: "Debit / Credit card" },
                    {
                      id: "Cash on Delivery",
                      icon: "💵",
                      label: "Cash on Delivery",
                      sub: "Pay when delivered",
                    },
                  ].map(({ id, icon, label, sub }) => (
                    <label
                      key={id}
                      className={`payment-option ${
                        payment === id ? "payment-option--selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={payment === id}
                        onChange={() => setPayment(id)}
                      />
                      <span className="payment-icon" aria-hidden="true">{icon}</span>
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
                    onChange={(e) => {
                      setCoupon(e.target.value.toUpperCase());
                      if (couponError) setCouponError("");
                    }}
                    disabled={!!appliedCoupon}
                    aria-label="Coupon code"
                    aria-invalid={!!couponError}
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCoupon("");
                        setCouponError("");
                      }}
                    >
                      Remove
                    </button>
                  ) : (
                    <button type="button" className="btn-primary" onClick={applyCoupon}>
                      Apply
                    </button>
                  )}
                </div>
                {couponError && (
                  <span className="form-error" role="alert">
                    ⚠ {couponError}
                  </span>
                )}
                <p className="coupon-hint">
                  Try:{" "}
                  <button
                    type="button"
                    className="inline-code"
                    onClick={() => {
                      setCoupon("HOSTEL50");
                      setCouponError("");
                    }}
                  >
                    HOSTEL50
                  </button>
                  ,{" "}
                  <button
                    type="button"
                    className="inline-code"
                    onClick={() => {
                      setCoupon("FIRSTORDER");
                      setCouponError("");
                    }}
                  >
                    FIRSTORDER
                  </button>
                </p>
                {appliedCoupon && (
                  <div className="coupon-applied">
                    ✅ {COUPONS[appliedCoupon].label} applied — saving ₹{bill.couponDiscount}!
                  </div>
                )}

                <button
                  type="button"
                  className="btn-primary"
                  style={{ marginTop: "20px" }}
                  onClick={() => setStep(2)}
                >
                  Review Order →
                </button>
              </div>
            )}
          </div>

          <div className={`card checkout-card ${step < 2 ? "checkout-card--disabled" : ""}`}>
            <div className="checkout-card__header">
              <h2>
                <span>✅</span> Order Summary
              </h2>
            </div>
            {step === 2 && (
              <div className="checkout-card__body">
                <div className="order-items-list">
                  {cart.map((item) => (
                    <div key={item.id} className="order-review-item">
                      <span aria-hidden="true">{item.image}</span>
                      <span className="order-review-name">
                        {item.name} × {item.quantity}
                      </span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="order-review-note">
                  📍 Delivering to <strong>{student.hostel}, Room {student.roomNumber}</strong>{" "}
                  via <strong>{payment}</strong>
                  {deliveryNotes.trim() && (
                    <p style={{ marginTop: "6px" }}>📝 Note: {deliveryNotes.trim()}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        <aside className="bill-sidebar" aria-label="Price summary">
          <div className="card bill-card">
            <h2>Price Details</h2>
            <div className="bill-row">
              <span>Item Total</span>
              <span>₹{bill.itemTotal}</span>
            </div>
            <div className="bill-row">
              <span>Delivery Fee</span>
              <span>₹{bill.deliveryFee}</span>
            </div>
            <div className="bill-row">
              <span>GST (5%)</span>
              <span>₹{bill.gst}</span>
            </div>
            {bill.couponDiscount > 0 && (
              <div className="bill-row bill-row--discount">
                <span>Coupon ({appliedCoupon})</span>
                <span>−₹{bill.couponDiscount}</span>
              </div>
            )}
            <hr className="bill-divider" />
            <div className="bill-row bill-row--total">
              <strong>Total</strong>
              <strong>₹{bill.finalTotal}</strong>
            </div>
            {bill.couponDiscount > 0 && (
              <div className="bill-savings">
                🎉 You save ₹{bill.couponDiscount} with this coupon!
              </div>
            )}

            {step === 2 && (
              <button
                type="button"
                className="btn-primary btn--full"
                style={{ marginTop: "16px" }}
                onClick={placeOrder}
                disabled={submitting}
              >
                {submitting ? "Placing Order..." : "Place Order 🍔"}
              </button>
            )}
            {step < 2 && (
              <div className="bill-note">Complete the steps above to place your order</div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Checkout;
