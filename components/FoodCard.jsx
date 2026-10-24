import { useContext } from "react";
import { AppContext } from "../context/AppContext";

function StarRating({ rating }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="star-rating" aria-label={`Rating: ${rating}`}>
      {Array.from({ length: 5 }, (_, i) => {
        if (i < full) return <span key={i} className="star star--full">★</span>;
        if (i === full && half) return <span key={i} className="star star--half">★</span>;
        return <span key={i} className="star star--empty">★</span>;
      })}
      <span className="star-num">{rating}</span>
    </span>
  );
}

/**
 * FoodCard component
 * @param {object} item - food item data
 * @param {function} onViewDetails - optional callback to open the detail modal
 */
function FoodCard({ item, onViewDetails }) {
  const { addToCart } = useContext(AppContext);

  return (
    <div className="food-card">
      {/* Clickable image area → opens detail modal */}
      <div
        className="food-image food-image--clickable"
        onClick={onViewDetails}
        role={onViewDetails ? "button" : undefined}
        tabIndex={onViewDetails ? 0 : undefined}
        onKeyPress={onViewDetails ? (e) => e.key === "Enter" && onViewDetails() : undefined}
        aria-label={onViewDetails ? `View details for ${item.name}` : undefined}
      >
        {item.image}
        {item.trending && (
          <span className="trending-badge">🔥 Trending</span>
        )}
        {onViewDetails && (
          <span className="view-details-hint" aria-hidden="true">
            👁 Details
          </span>
        )}
      </div>

      <div className="food-content">
        <div className="food-title">
          <h3
            className={onViewDetails ? "food-name-link" : ""}
            onClick={onViewDetails}
            role={onViewDetails ? "button" : undefined}
            tabIndex={-1}
          >
            {item.name}
          </h3>
          <span
            className={item.veg ? "veg-dot" : "nonveg-dot"}
            title={item.veg ? "Vegetarian" : "Non-vegetarian"}
          />
        </div>

        <StarRating rating={item.rating} />

        <div className="food-chips">
          <span className="chip chip--cal">🔥 {item.calories} kcal</span>
          <span className={`chip ${item.veg ? "chip--veg" : "chip--nonveg"}`}>
            {item.veg ? "🟢 Veg" : "🔴 Non-Veg"}
          </span>
        </div>

        <div className="food-bottom">
          <strong className="food-price">₹{item.price}</strong>
          <button
            className="add-btn"
            onClick={() => addToCart(item)}
            aria-label={`Add ${item.name} to cart`}
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}

export default FoodCard;
