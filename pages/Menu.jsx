import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import FoodCard from "../components/FoodCard";
import FoodDetailModal from "../components/FoodDetailModal";
import { restaurants, foodItems } from "../data/foodData";
import { useState } from "react";

function Menu() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();

  const restaurant = restaurants.find((item) => item.id === restaurantId);
  const menuItems = foodItems.filter((item) => item.restaurantId === restaurantId);

  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [selectedItem, setSelectedItem] = useState(null); // for detail modal

  const categories = ["All", ...new Set(menuItems.map((item) => item.category))];

  let filteredItems =
    category === "All"
      ? menuItems
      : menuItems.filter((item) => item.category === category);

  if (sortBy === "price-asc")
    filteredItems = [...filteredItems].sort((a, b) => a.price - b.price);
  if (sortBy === "price-desc")
    filteredItems = [...filteredItems].sort((a, b) => b.price - a.price);
  if (sortBy === "rating")
    filteredItems = [...filteredItems].sort((a, b) => b.rating - a.rating);
  if (sortBy === "trending")
    filteredItems = [...filteredItems].sort(
      (a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0)
    );

  if (!restaurant) {
    return (
      <>
        <Navbar />
        <main className="page-container">
          <div className="empty-state">
            <span className="empty-state__icon">🏪</span>
            <h3>Restaurant not found</h3>
            <button className="btn-primary" onClick={() => navigate("/home")}>
              Back to Home
            </button>
          </div>
        </main>
      </>
    );
  }

  const trendingCount = filteredItems.filter((i) => i.trending).length;

  return (
    <>
      <Navbar />

      <main className="page-container">
        <button
          className="back-btn"
          onClick={() => navigate("/home")}
          aria-label="Back to home"
        >
          ← Back to Outlets
        </button>

        {/* Restaurant Banner */}
        <section className="restaurant-banner">
          <div className="banner-image" aria-hidden="true">
            {restaurant.image}
          </div>
          <div className="banner-info">
            <div>
              {restaurant.badge && (
                <span className="restaurant-badge restaurant-badge--lg">
                  {restaurant.badge}
                </span>
              )}
              <h1>{restaurant.name}</h1>
              <p>{restaurant.description}</p>
            </div>
            <div className="banner-meta">
              <div className="banner-stat">
                <span>⭐</span>
                <div>
                  <strong>{restaurant.rating}</strong>
                  <span>Rating</span>
                </div>
              </div>
              <div className="banner-stat">
                <span>⏱️</span>
                <div>
                  <strong>{restaurant.time}</strong>
                  <span>Delivery</span>
                </div>
              </div>
              <div className="banner-stat">
                <span>🍽️</span>
                <div>
                  <strong>{menuItems.length}</strong>
                  <span>Items</span>
                </div>
              </div>
              {trendingCount > 0 && (
                <div className="banner-stat">
                  <span>🔥</span>
                  <div>
                    <strong>{trendingCount}</strong>
                    <span>Trending</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Controls */}
        <div className="menu-controls">
          <div
            className="category-container"
            role="group"
            aria-label="Filter by category"
          >
            {categories.map((item) => (
              <button
                key={item}
                className={`filter-pill ${category === item ? "filter-pill--active" : ""}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort menu items"
          >
            <option value="default">Sort by</option>
            <option value="rating">⭐ Top Rated</option>
            <option value="trending">🔥 Trending</option>
            <option value="price-asc">💰 Price: Low to High</option>
            <option value="price-desc">💰 Price: High to Low</option>
          </select>
        </div>

        {/* Food Grid — clicking the card info area opens the detail modal */}
        <div className="food-grid">
          {filteredItems.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              onViewDetails={() => setSelectedItem(item)}
            />
          ))}
        </div>
      </main>

      {/* Food Detail Modal */}
      {selectedItem && (
        <FoodDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </>
  );
}

export default Menu;