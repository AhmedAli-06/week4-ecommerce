import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { IconPlus } from '@tabler/icons-react';
import api from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import Reviews from '../components/Reviews.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let active = true;
    api.get(`/products/${id}`)
      .then((r) => active && setProduct(r.data))
      .catch(() => active && setError('Product not found.'));
    return () => { active = false; };
  }, [id]);

  usePageTitle(product ? product.name : 'Product');

  if (error) {
    return (
      <div className="wrap page">
        <p className="error">{error}</p>
        <Link to="/shop" className="btn">Back to shop</Link>
      </div>
    );
  }
  if (!product) return <div className="wrap page"><p className="muted">Loading…</p></div>;

  const out = product.stock <= 0;

  return (
    <div className="wrap page">
      <div className="grid">
        <div className="col-6">
          <div className="detail-swatch" aria-hidden="true">
            <span>{product.category}</span>
            <strong>{product.name}</strong>
          </div>
        </div>
        <div className="col-6">
          <span className="tag">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="price" style={{ fontSize: 22 }}>${product.price.toFixed(2)}</p>
          <p className="muted">{product.description}</p>
          <p className={out ? 'stock-low' : 'muted'}>
            {out ? 'Out of stock' : `${product.stock} in stock`}
          </p>
          <div className="row" style={{ marginTop: 12 }}>
            {!out && (
              <div className="field">
                <label htmlFor="qty" className="skip">Quantity</label>
                <input
                  id="qty"
                  className="input"
                  type="number"
                  min="1"
                  max={product.stock}
                  value={qty}
                  onChange={(e) => setQty(Math.min(product.stock, Math.max(1, Number(e.target.value) || 1)))}
                  style={{ width: 80 }}
                />
              </div>
            )}
            <button
              className="btn btn-primary"
              disabled={out}
              onClick={() => { add(product, qty); setAdded(true); setTimeout(() => setAdded(false), 1500); }}
            >
              <IconPlus size={16} /> {added ? 'Added to cart' : 'Add to cart'}
            </button>
            <Link to="/cart" className="btn">View cart</Link>
          </div>
        </div>
      </div>
      <Reviews productId={id} />
    </div>
  );
}
