import { memo } from "react";

function RestaurantCard({ restaurant, onSelect }) {
  return (
    <article
      className="restaurant-card"
      onClick={() => onSelect(restaurant.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(restaurant.id);
        }
      }}
      aria-label={`Open ${restaurant.name} menu`}
    >
      <div className="restaurant-image">
        <span className="restaurant-emoji" aria-hidden="true">{restaurant.image}</span>
        {restaurant.badge && (
          <span className="restaurant-badge">{restaurant.badge}</span>
        )}
      </div>

      <div className="restaurant-content">
        <h3>{restaurant.name}</h3>
        <p className="restaurant-desc">{restaurant.description}</p>

        <div className="restaurant-meta">
          <span className="meta-tag">
            <span aria-hidden="true">⭐</span> {restaurant.rating}
          </span>
          <span className="meta-tag">
            <span aria-hidden="true">⏱️</span> {restaurant.time}
          </span>
          <span className="meta-tag cuisine-tag">{restaurant.cuisine}</span>
        </div>

        <button type="button" className="btn-link" tabIndex={-1}>
          View Menu →
        </button>
      </div>
    </article>
  );
}

export default memo(RestaurantCard);
