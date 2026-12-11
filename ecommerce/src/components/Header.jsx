import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import './header.css';

function Header({ cart = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  const [searchText, setSearchText] = useState(urlSearch);

  useEffect(() => {
    setSearchText(urlSearch);
  }, [urlSearch]);

  const totalQuantity = Array.isArray(cart)
    ? cart.reduce((sum, cartItem) => sum + (Number(cartItem.quantity) || 0), 0)
    : 0;

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchText.trim();
    if (trimmed) {
      navigate(`/?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/');
    }
  };

  const handleSearchChange = (event) => {
    const nextValue = event.target.value;
    setSearchText(nextValue);
    if (nextValue === '' && urlSearch) {
      navigate('/');
    }
  };

  return (
    <div className="header">
      <div className="left-section">
        <Link to="/" className="header-link logo-text">
          Ecommerce
        </Link>
      </div>

      <form className="middle-section" onSubmit={handleSearchSubmit}>
        <input
          className="search-bar"
          type="search"
          placeholder="Search products"
          aria-label="Search products"
          value={searchText}
          onChange={handleSearchChange}
        />

        <button className="search-button" type="submit" aria-label="Search">
          <img
            className="search-icon"
            src="/images/icons/search-icon.png"
            alt="Search"
          />
        </button>
      </form>

      <div className="right-section">
        {user ? (
          <div className="auth-status">
            <span className="user-greeting">Hi, {user.name.split(' ')[0]}</span>
            <button type="button" className="sign-out-button" onClick={logout}>
              Sign out
            </button>
          </div>
        ) : (
          <Link className="orders-link header-link" to="/login">
            <span className="orders-text">Sign in</span>
          </Link>
        )}

        <Link className="orders-link header-link" to="/orders">
          <span className="orders-text">Orders</span>
        </Link>

        <Link className="cart-link header-link" to="/checkout" aria-label={`Cart (${totalQuantity} items)`}>
          <div className="cart-icon-wrapper">
            <img
              className="cart-icon"
              src="/images/icons/cart-icon.png"
              alt="Cart"
            />
            <span className="cart-quantity" data-testid="cart-quantity">
              {totalQuantity}
            </span>
          </div>
          <div className="cart-text">Cart</div>
        </Link>
      </div>
    </div>
  );
}

export default Header;
