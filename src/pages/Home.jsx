import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import OfferBanner from "../components/OfferBanner";
import FilterModal from "../components/FilterModal";
import RestaurantCard from "../components/RestaurantCard";
import StateFeedback from "../components/StateFeedback";
import { AppContext } from "../context/AppContext";
import { fetchRestaurantsWithMenus } from "../services/api";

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

  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);

  const loadRestaurants = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRestaurantsWithMenus({ signal });
      setRestaurants(data.restaurants);
      setMenuItems(data.menuItems);
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(err.message || "Could not load campus outlets. Please try again.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadRestaurants(controller.signal);
    return () => controller.abort();
  }, [loadRestaurants]);

  const activeFilterCount = useMemo(
    () =>
      [
        appliedFilters.sort !== "default",
        appliedFilters.minRating > 0,
        appliedFilters.maxPrice < 500,
        appliedFilters.vegOnly,
      ].filter(Boolean).length,
    [appliedFilters]
  );

  const handleApplyFilters = useCallback((newFilters) => {
    setAppliedFilters(newFilters);
  }, []);

  const handleSelectRestaurant = useCallback(
    (restaurantId) => {
      navigate(`/menu/${restaurantId}`);
    },
    [navigate]
  );

  const handleClearFilters = useCallback(() => {
    setSearch("");
    setCuisine("All");
    setAppliedFilters(DEFAULT_FILTERS);
  }, []);

  const filteredRestaurants = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const filtered = restaurants.filter((r) => {
      const matchSearch =
        !normalizedSearch ||
        r.name.toLowerCase().includes(normalizedSearch) ||
        r.description.toLowerCase().includes(normalizedSearch) ||
        r.cuisine.toLowerCase().includes(normalizedSearch);
      const matchCuisine = cuisine === "All" || r.cuisine === cuisine;
      const matchRating = r.rating >= appliedFilters.minRating;
      const restaurantItems = menuItems.filter((item) => item.restaurantId === r.id);
      const matchPrice =
        appliedFilters.maxPrice >= 500 ||
        restaurantItems.some((item) => item.price <= appliedFilters.maxPrice);
      const matchVeg =
        !appliedFilters.vegOnly || restaurantItems.some((item) => item.veg);

      return matchSearch && matchCuisine && matchRating && matchPrice && matchVeg;
    });

    if (appliedFilters.sort === "rating-desc") {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    if (appliedFilters.sort === "time-asc") {
      return [...filtered].sort((a, b) => parseInt(a.time, 10) - parseInt(b.time, 10));
    }
    if (appliedFilters.sort === "name-asc") {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }
    return filtered;
  }, [restaurants, menuItems, search, cuisine, appliedFilters]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  }, []);

  return (
    <>
      <OfferBanner />

      <main className="page-container">
        <section className="hero">
          <div className="hero__text">
            <p className="hero__greeting">
              {greeting}, {student?.name?.split(" ")[0] || "Student"} 👋
            </p>
            <h1>
              What are you
              <span> craving today?</span>
            </h1>
            <p className="hero__sub">
              Order from {restaurants.length || 8}+ campus outlets. Food at your hostel door.
            </p>
          </div>
          <div className="hero__emoji" aria-hidden="true">🍕</div>
        </section>

        <div className="search-filter-row">
          <div className="search-wrap search-wrap--grow">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input
              id="search-restaurants"
              type="text"
              placeholder="Search restaurants, cuisines..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
              aria-label="Search restaurants and cuisines"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <button
            type="button"
            id="open-filter-modal"
            className={`filter-btn ${activeFilterCount > 0 ? "filter-btn--active" : ""}`}
            onClick={() => setFilterModalOpen(true)}
            aria-label={`Open filters${activeFilterCount > 0 ? `, ${activeFilterCount} active` : ""}`}
          >
            <span aria-hidden="true">⚙️</span>
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="filter-btn-badge">{activeFilterCount}</span>
            )}
          </button>
        </div>

        <div className="filter-bar" role="group" aria-label="Filter by cuisine">
          {CUISINES.map((c) => (
            <button
              type="button"
              key={c}
              className={`filter-pill ${cuisine === c ? "filter-pill--active" : ""}`}
              onClick={() => setCuisine(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {activeFilterCount > 0 && (
          <div className="active-filters-bar">
            <span className="active-filters-label">Active:</span>
            {appliedFilters.sort !== "default" && (
              <span className="active-filter-chip">
                Sort:{" "}
                {appliedFilters.sort
                  .replace("-", " ")
                  .replace("asc", "↑")
                  .replace("desc", "↓")}
              </span>
            )}
            {appliedFilters.minRating > 0 && (
              <span className="active-filter-chip">⭐ {appliedFilters.minRating}+</span>
            )}
            {appliedFilters.maxPrice < 500 && (
              <span className="active-filter-chip">≤ ₹{appliedFilters.maxPrice}</span>
            )}
            {appliedFilters.vegOnly && (
              <span className="active-filter-chip">🟢 Veg Only</span>
            )}
            <button
              type="button"
              className="active-filter-clear"
              onClick={() => setAppliedFilters(DEFAULT_FILTERS)}
            >
              Clear all ✕
            </button>
          </div>
        )}

        <section aria-label="Campus Outlets">
          <div className="section-header">
            <div>
              <h2>Campus Outlets</h2>
              {!loading && !error && (
                <p>
                  {filteredRestaurants.length} outlet
                  {filteredRestaurants.length !== 1 ? "s" : ""} available
                </p>
              )}
            </div>
          </div>

          <StateFeedback
            loading={loading}
            error={error}
            isEmpty={filteredRestaurants.length === 0}
            skeletonCount={4}
            emptyIcon="🍽️"
            emptyTitle="No restaurants found"
            emptyMessage="Try a different search or clear your filters"
            onRetry={() => loadRestaurants()}
            emptyAction={
              <button type="button" className="btn-outline" onClick={handleClearFilters}>
                Clear Filters
              </button>
            }
          >
            <div className="restaurant-grid">
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  onSelect={handleSelectRestaurant}
                />
              ))}
            </div>
          </StateFeedback>
        </section>
      </main>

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
