import { memo, useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

function Navbar() {
  const { cartCount, darkMode, toggleDarkMode } = useContext(AppContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <div
          className="logo"
          onClick={() => navigate("/home")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              navigate("/home");
            }
          }}
          role="button"
          tabIndex={0}
        >
          <span className="logo__icon" aria-hidden="true">🍴</span>
          <span>
            Hostel<span className="logo__accent">Crave</span>
          </span>
        </div>

        <div className="navbar__actions">
          <button
            type="button"
            className="dark-toggle"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          <button
            type="button"
            className="mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={menuOpen}
          >
            <span className={`hamburger ${menuOpen ? "hamburger--open" : ""}`}>
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
        </div>

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>
          <NavLink
            to="/home"
            className={({ isActive }) => (isActive ? "nav-link--active" : "")}
            onClick={closeMenu}
          >
            🏠 Home
          </NavLink>
          <NavLink
            to="/orders"
            className={({ isActive }) => (isActive ? "nav-link--active" : "")}
            onClick={closeMenu}
          >
            📦 My Orders
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => (isActive ? "nav-link--active" : "")}
            onClick={closeMenu}
          >
            👤 Profile
          </NavLink>

          <NavLink
            to="/cart"
            className={({ isActive }) => `cart-btn ${isActive ? "cart-btn--active" : ""}`}
            onClick={closeMenu}
          >
            🛒 Cart
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default memo(Navbar);
