import { useEffect, useState } from 'react';
import { IconPlus, IconTrash, IconEdit } from '@tabler/icons-react';
import api from '../api/client.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

const EMPTY = { name: '', description: '', price: '', stock: '', category: 'home', image: '' };

export default function AdminProducts() {
  usePageTitle('Manage products');
  const [products, setProducts] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const load = () => {
    api.get('/products').then((r) => setProducts(r.data)).catch(() => setError('Load failed'));
  };
  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setSaved(false);
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) || 0 };
      if (editing) await api.put(`/products/${editing}`, payload);
      else await api.post('/products', payload);
      setForm(EMPTY);
      setEditing(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const del = async () => {
    if (!pendingDelete) return;
    setBusy(true);
    try {
      await api.delete(`/products/${pendingDelete}`);
      setPendingDelete(null);
      load();
    } catch {
      setPendingDelete(null);
    } finally {
      setBusy(false);
    }
  };

  const edit = (p) => {
    setEditing(p._id);
    setForm({ name: p.name, description: p.description, price: String(p.price), stock: String(p.stock), category: p.category, image: p.image });
  };

  if (!products) return <div className="wrap page"><p className="muted">Loading…</p></div>;

  return (
    <div className="wrap page">
      <div className="page-head">
        <div><span className="badge-admin">Admin</span><h1 style={{ marginTop: 6 }}>Manage products</h1></div>
      </div>
      {error && <p className="error">{error}</p>}
      {saved && <p className="success">Changes saved.</p>}
      <div className="grid">
        <div className="col-5">
          <form className="card stack" onSubmit={save}>
            <h3>{editing ? 'Edit product' : 'New product'}</h3>
            <div className="field"><label htmlFor="pn">Name</label><input id="pn" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="field"><label htmlFor="pd">Description</label><textarea id="pd" className="input" rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="row">
              <div className="field" style={{ flex: 1 }}><label htmlFor="pp">Price</label><input id="pp" className="input" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></div>
              <div className="field" style={{ flex: 1 }}><label htmlFor="ps">Stock</label><input id="ps" className="input" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
            </div>
            <div className="row">
              <div className="field" style={{ flex: 1 }}><label htmlFor="pc">Category</label>
                <select id="pc" className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option>home</option><option>kitchen</option><option>apparel</option>
                </select>
              </div>
              <div className="field" style={{ flex: 2 }}><label htmlFor="pi">Image URL</label><input id="pi" className="input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://…" /></div>
            </div>
            <div className="row">
              <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add product'}</button>
              {editing && <button className="btn" type="button" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
            </div>
          </form>
        </div>
        <div className="col-7">
          <table className="table">
            <thead><tr><th>Name</th><th>Price</th><th>Stock</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>{p.stock}</td>
                  <td className="row" style={{ justifyContent: 'flex-end' }}>
                    <button className="icon-btn" onClick={() => edit(p)} aria-label={`Edit ${p.name}`}><IconEdit size={16} /></button>
                    <button className="icon-btn" onClick={() => setPendingDelete(p._id)} aria-label={`Delete ${p.name}`}><IconTrash size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete product"
        body="The product will be removed from the shop. Existing orders keep their records."
        confirmLabel="Delete"
        danger
        busy={busy}
        onConfirm={del}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
