import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";

function Navbar() {
  const { cartCount } = useContext(AppContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div
        className="logo"
        onClick={() => navigate("/home")}
      >
        🍴 Hostel<span>Crave</span>
      </div>

      <button
        className="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        ☰
      </button>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/home">Home</Link>
        <Link to="/orders">My Orders</Link>
        <Link to="/profile">Profile</Link>

        <Link to="/cart" className="cart-btn">
          🛒 Cart
          <span>{cartCount}</span>
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;