import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const outOfStock = product.stockStatus === 'Out of Stock';

  return (
    <div className={`product-card ${outOfStock ? 'is-out' : ''}`}>
      <div className="product-card-top">
        <h3>{product.name}</h3>
        <span className={`stock-pill ${outOfStock ? 'out' : 'in'}`}>{product.stockStatus}</span>
      </div>
      <p className="product-desc">{product.description}</p>
      <div className="product-card-bottom">
        <span className="price">${Number(product.price).toFixed(2)}</span>
        <button
          className="btn-primary"
          disabled={outOfStock}
          onClick={() => addToCart(product, 1)}
        >
          {outOfStock ? 'Unavailable' : 'Add to cart'}
        </button>
      </div>
      {product.vendor?.name && <p className="sold-by">Sold by {product.vendor.name}</p>}
    </div>
  );
};

export default ProductCard;
