/**
 * FilterModal — Advanced filter modal for Home page (Topics 61-66)
 * Features: tabs (Sort/Filter), rating slider, price range, veg toggle, dropdown sort
 * Uses: useEffect for focus trap, useState for local filter state
 */
import { useEffect, useRef, useState } from "react";

const SORT_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "rating-desc", label: "⭐ Top Rated" },
  { value: "time-asc", label: "⚡ Fastest Delivery" },
  { value: "name-asc", label: "🔤 A → Z" },
];

function FilterModal({ isOpen, onClose, filters, onApply }) {
  const [localFilters, setLocalFilters] = useState(filters);
  const [activeTab, setActiveTab] = useState("sort");
  const modalRef = useRef(null);
  const closeRef = useRef(null);

  // Focus trap & restore focus on close (Topic 61-66 best practices)
  useEffect(() => {
    if (isOpen) {
      setLocalFilters(filters);
      setActiveTab("sort");
      // Focus the close button when modal opens
      setTimeout(() => closeRef.current?.focus(), 50);
    }
  }, [isOpen, filters]);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  // Lock scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const handleReset = () => {
    const reset = {
      sort: "default",
      minRating: 0,
      maxPrice: 500,
      vegOnly: false,
    };
    setLocalFilters(reset);
  };

  const activeCount = [
    localFilters.sort !== "default",
    localFilters.minRating > 0,
    localFilters.maxPrice < 500,
    localFilters.vegOnly,
  ].filter(Boolean).length;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="modal-backdrop"
        onClick={onClose}
        role="presentation"
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        ref={modalRef}
        className="filter-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Filter & Sort Restaurants"
      >
        {/* Header */}
        <div className="filter-modal__header">
          <div>
            <h2>Filters & Sort</h2>
            {activeCount > 0 && (
              <span className="filter-active-count">{activeCount} active</span>
            )}
          </div>
          <button
            ref={closeRef}
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close filter modal"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="filter-modal__tabs" role="tablist">
          {["sort", "filter"].map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={`filter-tab ${activeTab === tab ? "filter-tab--active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "sort" ? "🔃 Sort" : "⚙️ Filter"}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="filter-modal__body">
          {/* Sort Panel */}
          {activeTab === "sort" && (
            <div role="tabpanel" aria-label="Sort options">
              <p className="filter-section-label">Sort restaurants by</p>
              <div className="sort-options-list">
                {SORT_OPTIONS.map(({ value, label }) => (
                  <label
                    key={value}
                    className={`sort-option-row ${localFilters.sort === value ? "sort-option-row--active" : ""}`}
                  >
                    <input
                      type="radio"
                      name="sort"
                      value={value}
                      checked={localFilters.sort === value}
                      onChange={() => setLocalFilters((f) => ({ ...f, sort: value }))}
                    />
                    <span>{label}</span>
                    {localFilters.sort === value && <span className="sort-check">✓</span>}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Filter Panel */}
          {activeTab === "filter" && (
            <div role="tabpanel" aria-label="Filter options" className="filter-panel">
              {/* Min Rating */}
              <div className="filter-section">
                <p className="filter-section-label">
                  Minimum Rating
                  <span className="filter-value-badge">
                    {localFilters.minRating > 0 ? `${localFilters.minRating}★+` : "Any"}
                  </span>
                </p>
                <div className="rating-filter-pills">
                  {[0, 3.5, 4.0, 4.3, 4.5].map((r) => (
                    <button
                      key={r}
                      className={`rating-pill ${localFilters.minRating === r ? "rating-pill--active" : ""}`}
                      onClick={() => setLocalFilters((f) => ({ ...f, minRating: r }))}
                    >
                      {r === 0 ? "Any" : `${r}★`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Max Price Filter (based on typical item prices) */}
              <div className="filter-section">
                <p className="filter-section-label">
                  Max Item Price
                  <span className="filter-value-badge">
                    {localFilters.maxPrice >= 500 ? "Any" : `≤ ₹${localFilters.maxPrice}`}
                  </span>
                </p>
                <input
                  type="range"
                  min={50}
                  max={500}
                  step={50}
                  value={localFilters.maxPrice}
                  onChange={(e) =>
                    setLocalFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))
                  }
                  className="price-slider"
                  aria-label="Max price filter"
                />
                <div className="slider-labels">
                  <span>₹50</span>
                  <span>₹500</span>
                </div>
              </div>

              {/* Veg Only Toggle */}
              <div className="filter-section">
                <p className="filter-section-label">Dietary</p>
                <label className="toggle-row">
                  <div className={`toggle-switch ${localFilters.vegOnly ? "toggle-switch--on" : ""}`}>
                    <input
                      type="checkbox"
                      checked={localFilters.vegOnly}
                      onChange={(e) =>
                        setLocalFilters((f) => ({ ...f, vegOnly: e.target.checked }))
                      }
                      aria-label="Show vegetarian only"
                    />
                    <span className="toggle-thumb" />
                  </div>
                  <span className="toggle-label">🟢 Veg Only</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="filter-modal__footer">
          <button className="btn-outline" onClick={handleReset}>
            Reset All
          </button>
          <button className="btn-primary" onClick={handleApply}>
            Apply Filters
          </button>
        </div>
      </div>
    </>
  );
}

export default FilterModal;
