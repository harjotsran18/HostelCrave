import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import OfferBanner from "../components/OfferBanner";
import { restaurants } from "../data/foodData";
import { AppContext } from "../context/AppContext";

const CUISINES = ["All", "Italian", "Beverages", "South Indian", "Punjabi", "Street Food", "Snacks", "Chinese", "Fast Food"];

function Home() {
  const navigate = useNavigate();
  const { student } = useContext(AppContext);

  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");

  const filteredRestaurants = restaurants.filter((r) => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase());
    const matchCuisine = cuisine === "All" || r.cuisine === cuisine;
    return matchSearch && matchCuisine;
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <Navbar />
      <OfferBanner />

      <main className="page-container">
        {/* Hero */}
        <section className="hero">
          <div className="hero__text">
            <p className="hero__greeting">{greeting}, {student?.name?.split(" ")[0] || "Student"} 👋</p>
            <h1>
              What are you
              <span> craving today?</span>
            </h1>
            <p className="hero__sub">Order from 8+ campus outlets. Food at your hostel door.</p>
          </div>
          <div className="hero__emoji" aria-hidden="true">🍕</div>
        </section>

        {/* Search */}
        <div className="search-wrap">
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

        {/* Restaurants */}
        <section>
          <div className="section-header">
            <div>
              <h2>Campus Outlets</h2>
              <p>{filteredRestaurants.length} outlet{filteredRestaurants.length !== 1 ? "s" : ""} available</p>
            </div>
          </div>

          {filteredRestaurants.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state__icon">🍽️</span>
              <h3>No restaurants found</h3>
              <p>Try a different search or cuisine filter</p>
              <button className="btn-outline" onClick={() => { setSearch(""); setCuisine("All"); }}>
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
                  onKeyPress={(e) => e.key === "Enter" && navigate(`/menu/${restaurant.id}`)}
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
    </>
  );
}

export default Home;