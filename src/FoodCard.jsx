import { useContext } from "react";
import { AppContext } from "../context/AppContext";

function FoodCard({ item }) {
  const { addToCart } = useContext(AppContext);

  return (
    <div className="food-card">
      <div className="food-image">{item.image}</div>

      <div className="food-content">
        <div className="food-title">
          <h3>{item.name}</h3>

          <span
            className={
              item.veg ? "veg-dot" : "nonveg-dot"
            }
          ></span>
        </div>

        <p>{item.category}</p>

        <div className="food-bottom">
          <strong>₹{item.price}</strong>

          <button
            onClick={() => addToCart(item)}
          >
            Add +
          </button>
        </div>
      </div>
    </div>
  );
}

export default FoodCard;