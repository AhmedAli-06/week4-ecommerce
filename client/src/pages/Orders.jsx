import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/client.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

const STATUS_LABEL = { paid: 'Paid', shipped: 'Shipped', delivered: 'Delivered' };

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const location = useLocation();
  const placed = Boolean(location.state?.placed);
  usePageTitle('Orders');

  useEffect(() => {
    let active = true;
    api.get('/orders/mine')
      .then((r) => active && setOrders(r.data))
      .catch(() => active && setError('Could not load orders.'));
    return () => { active = false; };
  }, []);

  if (error) return <div className="wrap page"><p className="error">{error}</p></div>;
  if (!orders) return <div className="wrap page"><p className="muted">Loading…</p></div>;

  return (
    <div className="wrap page">
      <div className="page-head"><h1>Orders</h1></div>
      {placed && (
        <p className="success" style={{ marginBottom: 18 }}>
          Order placed. A confirmation would land in your inbox right about now.
        </p>
      )}
      {orders.length === 0 && <p className="state">No orders yet. <Link to="/shop" className="btn" style={{ marginLeft: 8 }}>Start shopping</Link></p>}
      {orders.length > 0 && (
        <table className="table">
          <thead>
            <tr><th>Date</th><th>Items</th><th>Ship to</th><th>Status</th><th>Total</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</td>
                <td className="muted">{o.address ? `${o.address.line1}, ${o.address.city}` : '—'}</td>
                <td><span className="tag">{STATUS_LABEL[o.status] || o.status}</span></td>
                <td><strong>${o.total.toFixed(2)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
