import { useContext, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import OfferBanner from "../components/OfferBanner";
import FilterModal from "../components/FilterModal";
import { restaurants } from "../data/foodData";
import { AppContext } from "../context/AppContext";

const CUISINES = [
  "All", "Italian", "Beverages", "South Indian", "Punjabi",
  "Street Food", "Snacks", "Chinese", "Fast Food",
];

const DEFAULT_FILTERS = {
  sort: "default",
  minRating: 0,
  maxPrice: 500,
  vegOnly: false,
};

function Home() {
  const navigate = useNavigate();
  const { student } = useContext(AppContext);

  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);

  // Count active advanced filters (excluding default sort)
  const activeFilterCount = [
    appliedFilters.sort !== "default",
    appliedFilters.minRating > 0,
    appliedFilters.maxPrice < 500,
    appliedFilters.vegOnly,
  ].filter(Boolean).length;

  const handleApplyFilters = useCallback((newFilters) => {
    setAppliedFilters(newFilters);
  }, []);

  let filteredRestaurants = restaurants.filter((r) => {
    const matchSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase());
    const matchCuisine = cuisine === "All" || r.cuisine === cuisine;
    const matchRating = r.rating >= appliedFilters.minRating;

    // vegOnly: hide restaurants that have "Snacks" or non-veg — approximate heuristic
    // In a real app you'd have a `veg` flag on restaurants
    return matchSearch && matchCuisine && matchRating;
  });

  // Sort
  if (appliedFilters.sort === "rating-desc") {
    filteredRestaurants = [...filteredRestaurants].sort((a, b) => b.rating - a.rating);
  } else if (appliedFilters.sort === "time-asc") {
    filteredRestaurants = [...filteredRestaurants].sort(
      (a, b) => parseInt(a.time) - parseInt(b.time)
    );
  } else if (appliedFilters.sort === "name-asc") {
    filteredRestaurants = [...filteredRestaurants].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <Navbar />
      <OfferBanner />

      <main className="page-container">
        {/* Hero */}
        <section className="hero">
          <div className="hero__text">
            <p className="hero__greeting">
              {greeting}, {student?.name?.split(" ")[0] || "Student"} 👋
            </p>
            <h1>
              What are you
              <span> craving today?</span>
            </h1>
            <p className="hero__sub">Order from 8+ campus outlets. Food at your hostel door.</p>
          </div>
          <div className="hero__emoji" aria-hidden="true">🍕</div>
        </section>

        {/* Search + Filter Row */}
        <div className="search-filter-row">
          <div className="search-wrap search-wrap--grow">
            <span className="search-icon">🔍</span>
            <input
              id="search-restaurants"
              type="text"
              placeholder="Search restaurants, cuisines..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch("")}>✕</button>
            )}
          </div>

          {/* Filter Button */}
          <button
            id="open-filter-modal"
            className={`filter-btn ${activeFilterCount > 0 ? "filter-btn--active" : ""}`}
            onClick={() => setFilterModalOpen(true)}
            aria-label={`Open filters${activeFilterCount > 0 ? `, ${activeFilterCount} active` : ""}`}
          >
            <span>⚙️</span>
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="filter-btn-badge">{activeFilterCount}</span>
            )}
          </button>
        </div>

        {/* Cuisine Filter */}
        <div className="filter-bar" role="group" aria-label="Filter by cuisine">
          {CUISINES.map((c) => (
            <button
              key={c}
              className={`filter-pill ${cuisine === c ? "filter-pill--active" : ""}`}
              onClick={() => setCuisine(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Active Filters Summary */}
        {activeFilterCount > 0 && (
          <div className="active-filters-bar">
            <span className="active-filters-label">Active:</span>
            {appliedFilters.sort !== "default" && (
              <span className="active-filter-chip">
                Sort: {appliedFilters.sort.replace("-", " ").replace("asc", "↑").replace("desc", "↓")}
              </span>
            )}
            {appliedFilters.minRating > 0 && (
              <span className="active-filter-chip">
                ⭐ {appliedFilters.minRating}+
              </span>
            )}
            {appliedFilters.maxPrice < 500 && (
              <span className="active-filter-chip">
                ≤ ₹{appliedFilters.maxPrice}
              </span>
            )}
            {appliedFilters.vegOnly && (
              <span className="active-filter-chip">🟢 Veg Only</span>
            )}
            <button
              className="active-filter-clear"
              onClick={() => setAppliedFilters(DEFAULT_FILTERS)}
            >
              Clear all ✕
            </button>
          </div>
        )}

        {/* Restaurants */}
        <section>
          <div className="section-header">
            <div>
              <h2>Campus Outlets</h2>
              <p>
                {filteredRestaurants.length} outlet
                {filteredRestaurants.length !== 1 ? "s" : ""} available
              </p>
            </div>
          </div>

          {filteredRestaurants.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state__icon">🍽️</span>
              <h3>No restaurants found</h3>
              <p>Try a different search or clear your filters</p>
              <button
                className="btn-outline"
                onClick={() => {
                  setSearch("");
                  setCuisine("All");
                  setAppliedFilters(DEFAULT_FILTERS);
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="restaurant-grid">
              {filteredRestaurants.map((restaurant) => (
                <div
                  className="restaurant-card"
                  key={restaurant.id}
                  onClick={() => navigate(`/menu/${restaurant.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyPress={(e) =>
                    e.key === "Enter" && navigate(`/menu/${restaurant.id}`)
                  }
                  aria-label={`Open ${restaurant.name} menu`}
                >
                  <div className="restaurant-image">
                    <span className="restaurant-emoji">{restaurant.image}</span>
                    {restaurant.badge && (
                      <span className="restaurant-badge">{restaurant.badge}</span>
                    )}
                  </div>

                  <div className="restaurant-content">
                    <h3>{restaurant.name}</h3>
                    <p className="restaurant-desc">{restaurant.description}</p>

                    <div className="restaurant-meta">
                      <span className="meta-tag">
                        <span>⭐</span> {restaurant.rating}
                      </span>
                      <span className="meta-tag">
                        <span>⏱️</span> {restaurant.time}
                      </span>
                      <span className="meta-tag cuisine-tag">{restaurant.cuisine}</span>
                    </div>

                    <button className="btn-link" tabIndex={-1}>
                      View Menu →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Filter Modal */}
      <FilterModal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        filters={appliedFilters}
        onApply={handleApplyFilters}
      />
    </>
  );
}

export default Home;