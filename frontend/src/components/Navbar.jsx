import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        Marketplace
      </Link>

      <nav className="nav-links">
        <Link to="/">Products</Link>
        {user?.role === 'vendor' && <Link to="/vendor">My Store</Link>}
        <Link to="/cart" className="cart-link">
          Cart
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>

        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="cta-link">
              Register
            </Link>
          </>
        )}

        {user && (
          <div className="user-menu">
            <span className="user-chip">
              {user.name} <em>({user.role})</em>
            </span>
            <button onClick={handleLogout} className="btn-link">
              Logout
            </button>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
