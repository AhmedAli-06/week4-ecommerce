import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IconSearch } from '@tabler/icons-react';
import api from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Catalog() {
  usePageTitle('Shop');
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState('newest');
  const [error, setError] = useState('');

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  useEffect(() => {
    api.get('/products/categories')
      .then((r) => setCategories(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setProducts(null);
    setError('');
    const params = {};
    if (q) params.q = q;
    if (category !== 'all') params.category = category;
    if (sort !== 'newest') params.sort = sort;
    api.get('/products', { params })
      .then((r) => { if (active) setProducts(r.data); })
      .catch(() => active && setError('Could not load products.'));
    return () => { active = false; };
  }, [q, category, sort]);

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <h1>Shop</h1>
          <p className="muted">A short list of essentials, in stock and ready to ship.</p>
        </div>
        <div className="field" style={{ minWidth: 240 }}>
          <label htmlFor="q" className="skip">Search</label>
          <div style={{ position: 'relative' }}>
            <IconSearch size={18} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--muted)' }} />
            <input id="q" className="input" style={{ paddingLeft: 38, width: '100%' }} placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="row" style={{ marginBottom: 22 }}>
        <div className="field">
          <label htmlFor="cat">Category</label>
          <select id="cat" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="sort">Sort by</label>
          <select id="sort" className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {!products && !error && <SkeletonGrid />}
      {products && products.length === 0 && <p className="state">No products match your filters.</p>}
      {products && products.length > 0 && (
        <div className="grid">
          {products.map((p) => (
            <div className="col-4" key={p._id}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
