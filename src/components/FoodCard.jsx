import { memo, useContext } from "react";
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

function FoodCard({ item, onViewDetails }) {
  const { cart, addToCart, increaseQuantity, decreaseQuantity } = useContext(AppContext);
  const cartItem = cart.find((c) => c.id === item.id);
  const quantity = cartItem?.quantity || 0;

  return (
    <article className="food-card">
      <div
        className="food-image food-image--clickable"
        onClick={onViewDetails}
        role={onViewDetails ? "button" : undefined}
        tabIndex={onViewDetails ? 0 : undefined}
        onKeyDown={
          onViewDetails
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onViewDetails();
                }
              }
            : undefined
        }
        aria-label={onViewDetails ? `View details for ${item.name}` : undefined}
      >
        {item.image}
        {item.trending && <span className="trending-badge">🔥 Trending</span>}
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
          {quantity > 0 ? (
            <div className="food-qty-stepper" aria-label={`${item.name} quantity in cart`}>
              <button
                type="button"
                className="food-qty-stepper__btn"
                onClick={() => decreaseQuantity(item.id)}
                aria-label={`Decrease ${item.name} quantity`}
              >
                −
              </button>
              <span className="food-qty-stepper__val">{quantity}</span>
              <button
                type="button"
                className="food-qty-stepper__btn"
                onClick={() => increaseQuantity(item.id)}
                aria-label={`Add ${item.name} to cart`}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="add-btn"
              onClick={() => addToCart(item)}
              aria-label={`Add ${item.name} to cart`}
            >
              + Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(FoodCard);
