import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";

function Navbar() {
  const { cartCount, darkMode, toggleDarkMode } = useContext(AppContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="logo" onClick={() => navigate("/home")} role="button" tabIndex={0}>
        <span className="logo__icon">🍴</span>
        <span>Hostel<span className="logo__accent">Crave</span></span>
      </div>

      <div className="navbar__actions">
        <button
          className="dark-toggle"
          onClick={toggleDarkMode}
          aria-label="Toggle dark mode"
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? "☀️" : "🌙"}
        </button>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle Navigation Menu"
          aria-expanded={menuOpen}
        >
          <span className={`hamburger ${menuOpen ? "hamburger--open" : ""}`}>
            <span></span><span></span><span></span>
          </span>
        </button>
      </div>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/home" onClick={() => setMenuOpen(false)}>🏠 Home</Link>
        <Link to="/orders" onClick={() => setMenuOpen(false)}>📦 My Orders</Link>
        <Link to="/profile" onClick={() => setMenuOpen(false)}>👤 Profile</Link>

        <Link to="/cart" className="cart-btn" onClick={() => setMenuOpen(false)}>
          🛒 Cart
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
