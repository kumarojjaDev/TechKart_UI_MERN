import { Link } from "react-router-dom";
import { useCart } from "../context/useCart.jsx";
import { FiHome, FiSettings, FiShoppingCart, FiUser, FiPackage, FiLogOut } from "react-icons/fi";
import logo from "../assets/logo.png";

export default function Navbar({ onLogout }) {
  const { cartCount } = useCart();
  const isAdmin = localStorage.getItem('role') === 'admin';

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', gap: '1rem' }}>
          <img src={logo} alt="TechKart" className="navbar-logo-img" style={{ height: '50px' }} />
          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', letterSpacing: '1px' }}>TechKart</span>
        </Link>
      </div>

      <div className="navbar-right destkop-menu" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <Link to="/" className="nav-link" title="Home">
          <FiHome size={24} />
        </Link>
        {isAdmin && (
          <Link to="/admin" className="nav-link" style={{ color: 'var(--error-color)' }} title="Admin Dashboard">
            <FiSettings size={24} />
          </Link>
        )}
        <Link to="/cart" className="nav-link" title="Cart">
          <div style={{ position: 'relative', display: 'flex' }}>
            <FiShoppingCart size={24} />
            {cartCount > 0 && <span className="cart-badge" style={{ top: '-8px', right: '-8px' }}>{cartCount}</span>}
          </div>
        </Link>
        <Link to="/profile" className="nav-link" title="Profile">
          <FiUser size={24} />
        </Link>
        <Link to="/my-orders" className="nav-link" title="My Orders">
          <FiPackage size={24} />
        </Link>
        <button className="btn btn-primary" onClick={onLogout} style={{ padding: '0.4rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Logout">
          <FiLogOut size={20} />
        </button>
      </div>
    </nav>
  );
}
