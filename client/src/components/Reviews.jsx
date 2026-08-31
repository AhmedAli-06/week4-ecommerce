import { useEffect, useState } from 'react';
import { IconStar, IconStarFilled } from '@tabler/icons-react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ConfirmModal from './ConfirmModal.jsx';

export function Stars({ value }) {
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) =>
        i < value ? <IconStarFilled key={i} size={16} /> : <IconStar key={i} size={16} />
      )}
    </span>
  );
}

export default function Reviews({ productId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const load = () => {
    api.get(`/products/${productId}/reviews`)
      .then((r) => setReviews(r.data))
      .catch(() => setError('Could not load reviews.'));
  };
  useEffect(load, [productId]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setSaved(false);
    try {
      await api.post(`/products/${productId}/reviews`, { rating, comment });
      setComment('');
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your review.');
    } finally {
      setBusy(false);
    }
  };

  const removeMine = async () => {
    setBusy(true);
    try {
      await api.delete(`/products/${productId}/reviews`);
      setConfirmOpen(false);
      load();
    } catch {
      setConfirmOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const mine = user ? (reviews || []).find((r) => r.user?._id === user._id) : null;
  const average = reviews && reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section style={{ marginTop: 48 }}>
      <div className="page-head" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Reviews</h2>
        {average && (
          <p className="muted" style={{ margin: 0 }}>
            <Stars value={Math.round(average)} /> {average} from {reviews.length} review{reviews.length === 1 ? '' : 's'}
          </p>
        )}
      </div>

      {user && (
        <form className="card stack" style={{ marginBottom: 18 }} onSubmit={submit}>
          <h3>{mine ? 'Update your review' : 'Write a review'}</h3>
          <div className="field">
            <label htmlFor="rating">Rating</label>
            <select id="rating" className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              <option value={5}>5 · Excellent</option>
              <option value={4}>4 · Good</option>
              <option value={3}>3 · Fair</option>
              <option value={2}>2 · Poor</option>
              <option value={1}>1 · Bad</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="comment">Comment (optional)</label>
            <textarea id="comment" className="input" rows="2" maxLength="600" value={comment} onChange={(e) => setComment(e.target.value)} placeholder={mine?.comment || 'What did you think?'} />
          </div>
          {saved && <p className="success">Review saved.</p>}
          {error && <p className="error">{error}</p>}
          <div className="row">
            <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>
              {busy ? 'Saving…' : mine ? 'Update review' : 'Post review'}
            </button>
            {mine && (
              <button className="btn btn-danger btn-sm" type="button" onClick={() => setConfirmOpen(true)}>
                Remove mine
              </button>
            )}
          </div>
        </form>
      )}

      {!reviews && !error && <p className="muted">Loading reviews…</p>}
      {reviews && reviews.length === 0 && <p className="muted">No reviews yet. {user ? 'Be the first.' : 'Sign in to write one.'}</p>}
      {reviews && reviews.length > 0 && (
        <div>
          {reviews.map((r) => (
            <div className="review" key={r._id}>
              <div className="review-head">
                <span className="review-name">{r.user?.name || 'Deleted user'}</span>
                <Stars value={r.rating} />
                <span className="muted" style={{ fontSize: 13 }}>{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
              {r.comment && <p>{r.comment}</p>}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Remove your review"
        body="Your rating and comment will be deleted. This cannot be undone."
        confirmLabel="Remove"
        danger
        busy={busy}
        onConfirm={removeMine}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}