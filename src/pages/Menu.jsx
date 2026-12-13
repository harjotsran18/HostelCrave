import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FoodCard from "../components/FoodCard";
import FoodDetailModal from "../components/FoodDetailModal";
import StateFeedback from "../components/StateFeedback";
import { fetchMenuByRestaurant } from "../services/api";

function Menu() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [selectedItem, setSelectedItem] = useState(null);

  const loadMenu = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMenuByRestaurant(restaurantId, { signal });
        setRestaurant(data.restaurant);
        setMenuItems(data.items);
        setCategory("All");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to load menu items.");
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [restaurantId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadMenu(controller.signal);
    return () => controller.abort();
  }, [loadMenu]);

  const categories = useMemo(
    () => ["All", ...new Set(menuItems.map((item) => item.category))],
    [menuItems]
  );

  const filteredItems = useMemo(() => {
    const base =
      category === "All"
        ? menuItems
        : menuItems.filter((item) => item.category === category);

    if (sortBy === "price-asc") return [...base].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...base].sort((a, b) => b.price - a.price);
    if (sortBy === "rating") return [...base].sort((a, b) => b.rating - a.rating);
    if (sortBy === "trending") {
      return [...base].sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0));
    }
    return base;
  }, [menuItems, category, sortBy]);

  const trendingCount = useMemo(
    () => filteredItems.filter((item) => item.trending).length,
    [filteredItems]
  );

  if (!loading && !error && !restaurant) {
    return (
      <main className="page-container">
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">🏪</span>
          <h3>Restaurant not found</h3>
          <p>The campus outlet you requested is not available.</p>
          <button type="button" className="btn-primary" onClick={() => navigate("/home")}>
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="page-container">
        <button
          type="button"
          className="back-btn"
          onClick={() => navigate("/home")}
          aria-label="Back to home"
        >
          ← Back to Outlets
        </button>

        {restaurant && (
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
                  <span aria-hidden="true">⭐</span>
                  <div>
                    <strong>{restaurant.rating}</strong>
                    <span>Rating</span>
                  </div>
                </div>
                <div className="banner-stat">
                  <span aria-hidden="true">⏱️</span>
                  <div>
                    <strong>{restaurant.time}</strong>
                    <span>Delivery</span>
                  </div>
                </div>
                <div className="banner-stat">
                  <span aria-hidden="true">🍽️</span>
                  <div>
                    <strong>{menuItems.length}</strong>
                    <span>Items</span>
                  </div>
                </div>
                {trendingCount > 0 && (
                  <div className="banner-stat">
                    <span aria-hidden="true">🔥</span>
                    <div>
                      <strong>{trendingCount}</strong>
                      <span>Trending</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {!loading && !error && restaurant && (
          <div className="menu-controls">
            <div className="category-container" role="group" aria-label="Filter by category">
              {categories.map((item) => (
                <button
                  type="button"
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
        )}

        <StateFeedback
          loading={loading}
          error={error}
          isEmpty={filteredItems.length === 0}
          skeletonCount={3}
          emptyIcon="🍽️"
          emptyTitle="No menu items in this category"
          emptyMessage="Try choosing another category filter."
          onRetry={() => loadMenu()}
          emptyAction={
            <button type="button" className="btn-outline" onClick={() => setCategory("All")}>
              Show All Items
            </button>
          }
        >
          <div className="food-grid">
            {filteredItems.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                onViewDetails={() => setSelectedItem(item)}
              />
            ))}
          </div>
        </StateFeedback>
      </main>

      {selectedItem && (
        <FoodDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </>
  );
}

export default Menu;
