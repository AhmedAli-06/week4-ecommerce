import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import api from '../api/client.js';

export default function Checkout() {
  const { items, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [address, setAddress] = useState({ name: user?.name || '', line1: '', city: '', postal: '' });
  usePageTitle('Checkout');

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const set = (k) => (e) => setAddress((a) => ({ ...a, [k]: e.target.value }));

  const placeOrder = async () => {
    setStatus('loading');
    setError('');
    try {
      await api.post('/orders', { items, address });
      clear();
      navigate('/orders', { state: { placed: true } });
    } catch (e) {
      setError(e.response?.data?.message || 'Order failed. Please try again.');
      setStatus('idle');
    }
  };

  if (items.length === 0) {
    return (
      <div className="wrap page">
        <h1>Checkout</h1>
        <p className="state">Nothing to check out. <Link to="/shop" className="btn" style={{ marginLeft: 8 }}>Browse shop</Link></p>
      </div>
    );
  }

  const ready = address.name.trim() && address.line1.trim() && address.city.trim() && address.postal.trim();

  return (
    <div className="wrap page">
      <div className="page-head"><h1>Checkout</h1></div>
      <div className="grid">
        <div className="col-7">
          <div className="card stack">
            <h3>Shipping address</h3>
            <div className="field">
              <label htmlFor="aname">Full name</label>
              <input id="aname" className="input" value={address.name} onChange={set('name')} autoComplete="name" />
            </div>
            <div className="field">
              <label htmlFor="aline">Street address</label>
              <input id="aline" className="input" value={address.line1} onChange={set('line1')} autoComplete="address-line1" />
            </div>
            <div className="row">
              <div className="field" style={{ flex: 2 }}>
                <label htmlFor="acity">City</label>
                <input id="acity" className="input" value={address.city} onChange={set('city')} autoComplete="address-level2" />
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label htmlFor="apostal">Postal code</label>
                <input id="apostal" className="input" value={address.postal} onChange={set('postal')} autoComplete="postal-code" />
              </div>
            </div>
            <p className="notice" style={{ margin: 0 }}>
              Demo mode: this is a simulated checkout. No payment is taken and order confirmation is instant.
            </p>
          </div>
        </div>
        <div className="col-5">
          <div className="summary">
            <h3>Order summary</h3>
            <div className="stack" style={{ gap: 6, marginBottom: 12 }}>
              {items.map((i) => (
                <div className="row" key={i.product} style={{ justifyContent: 'space-between', fontSize: 14 }}>
                  <span className="muted">{i.name} × {i.quantity}</span>
                  <span>${(i.price * i.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '12px 0' }} />
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span>Total</span><strong style={{ fontSize: 18 }}>${total.toFixed(2)}</strong>
            </div>
            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}
              disabled={status === 'loading' || !ready}
              onClick={placeOrder}
            >
              {status === 'loading' ? 'Placing order…' : 'Place order'}
            </button>
            {!ready && <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Fill in the shipping address to continue.</p>}
            {error && <p className="error" style={{ marginTop: 10 }}>{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
