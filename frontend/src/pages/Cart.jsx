import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const { items, isGuest, cartLoading, updateQuantity, removeFromCart, cartTotal } = useCart();

  if (cartLoading) return <div className="page-loading">Loading your cart...</div>;

  return (
    <div className="page">
      <h1>Your cart</h1>
      {isGuest && (
        <p className="guest-note">
          You're shopping as a guest. <Link to="/login">Log in</Link> to save this cart to your
          account.
        </p>
      )}

      {items.length === 0 ? (
        <p>
          Your cart is empty. <Link to="/">Browse products</Link>.
        </p>
      ) : (
        <>
          <div className="cart-list">
            {items.map(({ product, quantity }) => (
              <div className="cart-row" key={product._id}>
                <div className="cart-row-info">
                  <h3>{product.name}</h3>
                  <p>${Number(product.price).toFixed(2)} each</p>
                  {product.stockStatus === 'Out of Stock' && (
                    <p className="warning-text">This item just went out of stock.</p>
                  )}
                </div>

                <div className="cart-row-controls">
                  <label>
                    Qty
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) =>
                        updateQuantity(product._id, Math.max(1, Number(e.target.value)))
                      }
                    />
                  </label>
                  <span className="line-total">
                    ${(quantity * Number(product.price)).toFixed(2)}
                  </span>
                  <button className="btn-danger" onClick={() => removeFromCart(product._id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <span>Total</span>
            <strong>${cartTotal.toFixed(2)}</strong>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
