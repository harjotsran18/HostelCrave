/**
 * FoodDetailModal — Item detail popup (Topics 61-66)
 * Shows full item info: emoji, ratings, calories, description, veg badge
 * Animated overlay with scroll-locked backdrop
 */
import { useContext, useEffect, useRef } from "react";
import { AppContext } from "../context/AppContext";

function FoodDetailModal({ item, onClose }) {
  const { addToCart } = useContext(AppContext);
  const closeBtnRef = useRef(null);

  // Focus close button on mount
  useEffect(() => {
    setTimeout(() => closeBtnRef.current?.focus(), 50);
  }, []);

  // Escape to close
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  // Lock scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  if (!item) return null;

  const handleAdd = () => {
    addToCart(item);
    onClose();
  };

  return (
    <>
      <div
        className="modal-backdrop"
        onClick={onClose}
        role="presentation"
        aria-hidden="true"
      />

      <div
        className="food-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Details for ${item.name}`}
      >
        {/* Close */}
        <button
          ref={closeBtnRef}
          className="modal-close-btn food-detail-close"
          onClick={onClose}
          aria-label="Close details"
        >
          ✕
        </button>

        {/* Hero Image */}
        <div className="food-detail-hero">
          <span className="food-detail-emoji">{item.image}</span>
          {item.trending && (
            <span className="food-detail-trending">🔥 Trending Now</span>
          )}
        </div>

        {/* Content */}
        <div className="food-detail-body">
          <div className="food-detail-title-row">
            <h2 className="food-detail-name">{item.name}</h2>
            <span
              className={item.veg ? "veg-badge" : "nonveg-badge"}
              title={item.veg ? "Vegetarian" : "Non-vegetarian"}
            >
              {item.veg ? "🟢 Veg" : "🔴 Non-Veg"}
            </span>
          </div>

          {/* Stats Grid */}
          <div className="food-detail-stats">
            <div className="food-detail-stat">
              <span className="stat-icon-lg">⭐</span>
              <strong>{item.rating}</strong>
              <span>Rating</span>
            </div>
            <div className="food-detail-stat">
              <span className="stat-icon-lg">🔥</span>
              <strong>{item.calories}</strong>
              <span>Calories</span>
            </div>
            <div className="food-detail-stat">
              <span className="stat-icon-lg">🏷️</span>
              <strong>{item.category}</strong>
              <span>Category</span>
            </div>
          </div>

          {/* Description */}
          <p className="food-detail-desc">
            {item.veg ? "🌿 Pure vegetarian" : "🍗 Non-vegetarian"} ·{" "}
            {item.calories} kcal · Rated {item.rating}/5 by students
          </p>

          {/* Tags */}
          <div className="food-detail-tags">
            {item.trending && <span className="detail-tag detail-tag--hot">🔥 Trending</span>}
            <span className="detail-tag">{item.category}</span>
            <span className="detail-tag">{item.calories} kcal</span>
          </div>
        </div>

        {/* Footer */}
        <div className="food-detail-footer">
          <div className="food-detail-price">
            <span className="price-label">Price</span>
            <strong className="price-amount">₹{item.price}</strong>
          </div>
          <button className="btn-primary food-detail-add" onClick={handleAdd}>
            + Add to Cart
          </button>
        </div>
      </div>
    </>
  );
}

export default FoodDetailModal;
