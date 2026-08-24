import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";

function Cart() {
  const {
    cart,
    cartTotal,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useContext(AppContext);

  const navigate = useNavigate();

  const deliveryFee = cart.length > 0 ? 50 : 0;
  const gst = Math.round(cartTotal * 0.05);
  const grandTotal = cartTotal + deliveryFee + gst;

  return (
    <>
      <Navbar />

      <main className="page-container">
        <h1 className="page-title">Your Cart 🛒</h1>

        {cart.length === 0 ? (
          <div className="empty-state empty-state--lg">
            <span className="empty-state__icon">🛒</span>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added anything yet.</p>
            <button className="btn-primary" onClick={() => navigate("/home")}>
              Explore Outlets
            </button>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Items */}
            <div className="cart-items">
              <div className="card">
                <div className="card__header">
                  <h2>Order Items</h2>
                  <span className="badge">{cart.length} item{cart.length !== 1 ? "s" : ""}</span>
                </div>

                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-food-image">{item.image}</div>

                    <div className="cart-details">
                      <h3>{item.name}</h3>
                      <p className="cart-price">₹{item.price} each</p>

                      <div className="quantity-controls">
                        <button
                          className="qty-btn"
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="qty-val">{item.quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => increaseQuantity(item.id)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-right">
                      <strong className="cart-subtotal">₹{item.price * item.quantity}</strong>
                      <button
                        className="remove-btn"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        🗑️ Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill */}
            <div className="bill-sidebar">
              <div className="card bill-card">
                <h2>Bill Details</h2>

                <div className="bill-row">
                  <span>Item Total</span>
                  <span>₹{cartTotal}</span>
                </div>
                <div className="bill-row">
                  <span>Hostel Delivery</span>
                  <span>₹{deliveryFee}</span>
                </div>
                <div className="bill-row">
                  <span>GST (5%)</span>
                  <span>₹{gst}</span>
                </div>

                <hr className="bill-divider" />

                <div className="bill-row bill-row--total">
                  <strong>Total</strong>
                  <strong>₹{grandTotal}</strong>
                </div>

                <div className="bill-savings">
                  💡 Use code <strong>HOSTEL50</strong> at checkout to save ₹50!
                </div>

                <button
                  className="btn-primary btn--full"
                  onClick={() => navigate("/checkout")}
                >
                  Proceed to Checkout →
                </button>
                <button
                  className="btn-outline btn--full"
                  style={{ marginTop: "10px" }}
                  onClick={() => navigate("/home")}
                >
                  Add More Items
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default Cart;