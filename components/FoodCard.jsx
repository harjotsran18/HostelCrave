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

function FoodCard({ item }) {
  const { addToCart } = useContext(AppContext);

  return (
    <div className="food-card">
      <div className="food-image">
        {item.image}
        {item.trending && <span className="trending-badge">🔥 Trending</span>}
      </div>

      <div className="food-content">
        <div className="food-title">
          <h3>{item.name}</h3>
          <span
            className={item.veg ? "veg-dot" : "nonveg-dot"}
            title={item.veg ? "Vegetarian" : "Non-vegetarian"}
          ></span>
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
