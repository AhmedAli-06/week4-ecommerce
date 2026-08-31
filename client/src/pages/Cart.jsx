import { Link } from 'react-router-dom';
import { IconTrash } from '@tabler/icons-react';
import { useCart } from '../context/CartContext.jsx';

export default function Cart() {
  const { items, setQty, remove, clear } = useCart();
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="wrap page">
        <h1>Cart</h1>
        <p className="state">Your cart is empty. <Link to="/shop" className="btn" style={{ marginLeft: 8 }}>Go shopping</Link></p>
      </div>
    );
  }

  return (
    <div className="wrap page">
      <div className="page-head"><h1>Cart</h1></div>
      <div className="grid">
        <div className="col-8">
          <div className="stack">
            {items.map((i) => (
              <div className="card row" key={i.product} style={{ justifyContent: 'space-between' }}>
                <div className="row" style={{ gap: 14 }}>
                  <span className="mini-swatch" aria-hidden="true" />
                  <div>
                    <strong>{i.name}</strong>
                    <div className="muted">${i.price.toFixed(2)} each</div>
                  </div>
                </div>
                <div className="row">
                  <input className="input" style={{ width: 72 }} type="number" min="1" value={i.quantity} onChange={(e) => setQty(i.product, Number(e.target.value))} aria-label={`Quantity for ${i.name}`} />
                  <button className="icon-btn" onClick={() => remove(i.product)} aria-label={`Remove ${i.name}`}><IconTrash size={18} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-4">
          <div className="summary">
            <h3>Summary</h3>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="muted">Subtotal</span><strong>${total.toFixed(2)}</strong>
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="muted">Shipping</span><strong>Free</strong>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '12px 0' }} />
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span>Total</span><strong style={{ fontSize: 18 }}>${total.toFixed(2)}</strong>
            </div>
            <div className="stack" style={{ marginTop: 14 }}>
              <Link to="/checkout" className="btn btn-primary">Checkout</Link>
              <button className="btn btn-danger" onClick={clear}>Clear cart</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
