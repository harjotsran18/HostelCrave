import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

/**
 * MainLayout — Shared shell for authenticated/main routes using React Router Outlet.
 */
function MainLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-shell__content">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}

export default MainLayout;
