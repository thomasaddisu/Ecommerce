import { Link } from 'react-router';
import './header.css';

function CheckoutHeader({ cart = [] }) {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="checkout-header">
      <div className="header-content">
        <div className="checkout-header-left-section">
          <Link to="/" className="header-link logo-text">
            <span className="logo-k">K</span>alanix Shop
          </Link>
        </div>

        <div className="checkout-header-middle-section">
          Checkout (
          <Link className="return-to-home-link" to="/">
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Link>
          )
        </div>

        <div className="checkout-header-right-section">
          <img src="/images/icons/checkout-lock-icon.png" alt="Secure checkout" />
        </div>
      </div>
    </div>
  );
}

export default CheckoutHeader;
