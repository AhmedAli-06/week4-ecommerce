import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { add } = useCart();
  return (
    <article className="card product">
      <Link to={`/product/${product._id}`} className="product-media">
        <span className="product-swatch" aria-hidden="true">{product.category}</span>
      </Link>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="tag">{product.category}</span>
        <span className="price">${product.price.toFixed(2)}</span>
      </div>
      <h3><Link to={`/product/${product._id}`}>{product.name}</Link></h3>
      <button className="btn btn-primary" onClick={() => add(product)}>Add to cart</button>
    </article>
  );
}
