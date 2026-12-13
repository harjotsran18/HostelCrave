import { memo } from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <strong>🍴 HostelCrave</strong>
          <span>Campus Food Delivery — Fast to your hostel door</span>
        </div>
        <nav className="site-footer__links" aria-label="Footer navigation">
          <Link to="/home">Outlets</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/profile">Profile</Link>
        </nav>
      </div>
    </footer>
  );
}

export default memo(Footer);
