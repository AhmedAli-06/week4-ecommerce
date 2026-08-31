import { Link } from 'react-router-dom';
import { IconArrowRight } from '@tabler/icons-react';
import { useAuth } from '../context/AuthContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import ProductCard from '../components/ProductCard.jsx';
import api from '../api/client.js';
import { useEffect, useState } from 'react';

const CATEGORIES = ['home', 'kitchen', 'apparel'];

export default function Home() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState(null);
  usePageTitle();

  useEffect(() => {
    let active = true;
    api.get('/products').then((r) => active && setFeatured(r.data.slice(0, 6))).catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <div className="wrap page home-page">
      <section className="home-hero">
        <span className="tag">New season, small batches</span>
        <h1>A small store for useful, well-made things.</h1>
        <p className="muted">
          Every item here is chosen, used, and stocked in limited runs.
          Order today, it ships within two days.
        </p>
        <div className="row">
          <Link to="/shop" className="btn btn-primary">Shop the catalog <IconArrowRight size={16} /></Link>
          {!user && <Link to="/login" className="btn">Sign in with demo</Link>}
        </div>
      </section>

      <p className="hero-strip">
        Free shipping over $50 &nbsp;·&nbsp; 30-day returns &nbsp;·&nbsp; Ships in 48 hours
      </p>

      <section style={{ marginBottom: 40 }}>
        <div className="page-head" style={{ marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>Shop by category</h2>
        </div>
        <div className="grid">
          {CATEGORIES.map((c) => (
            <div className="col-4" key={c}>
              <Link to={`/shop?category=${c}`} className="cat-link">
                {c} <IconArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="page-head" style={{ marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>Featured</h2>
          <Link to="/shop" className="muted" style={{ fontSize: 14, textDecoration: 'none' }}>All products</Link>
        </div>
        {!featured && <p className="muted">Loading…</p>}
        {featured && featured.length > 0 && (
          <div className="grid">
            {featured.map((p) => (
              <div className="col-4" key={p._id}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
