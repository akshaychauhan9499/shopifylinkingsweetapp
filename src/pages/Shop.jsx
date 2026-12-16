import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { SORT_OPTIONS } from '@shared/shopify/index.js';
import { useCart } from '../context/CartContext.jsx';
import { useAsync } from '../useAsync.js';
import ProductCard, { ErrorState, ProductGridSkeleton } from '../components/ProductCard.jsx';
import { SearchIcon } from '../components/Icons.jsx';

export default function Shop() {
  const { shop } = useCart();
  // Filters live in the URL (?q=&collection=&sort=) so results are shareable and survive refresh.
  const [params, setParams] = useSearchParams();
  const search = params.get('q') || '';
  const collection = params.get('collection') || '';
  const sort = params.get('sort') || 'featured';

  const [input, setInput] = useState(search);
  useEffect(() => setInput(search), [search]);

  // Debounce typing so we don't call Shopify on every keystroke.
  useEffect(() => {
    if (input === search) return undefined;
    const t = setTimeout(() => update({ q: input.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  function update(patch) {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  }

  const collections = useAsync(() => shop.getCollections(), []);
  const products = useAsync(() => shop.getProducts({ search, collection, sort }), [search, collection, sort]);
  const active = collections.data?.find((c) => c.handle === collection);

  return (
    <div className="container section">
      <div className="shop-head">
        <div>
          <h1 className="page-title">{active ? active.title : search ? `Results for “${search}”` : 'All sweets'}</h1>
          {active?.description && <p className="muted">{active.description}</p>}
        </div>
        <div className="toolbar">
          <label className="search search-inline">
            <SearchIcon width={18} height={18} />
            <input type="search" placeholder="Search sweets" value={input} onChange={(e) => setInput(e.target.value)} aria-label="Search sweets" />
          </label>
          <select value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? '' : e.target.value })} aria-label="Sort by">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="chips-scroll filters" role="tablist" aria-label="Categories">
        <button className={`chip ${!collection ? 'active' : ''}`} onClick={() => update({ collection: '' })} role="tab" aria-selected={!collection}>All</button>
        {collections.data?.map((c) => (
          <button key={c.id} className={`chip ${collection === c.handle ? 'active' : ''}`} onClick={() => update({ collection: c.handle })} role="tab" aria-selected={collection === c.handle}>
            {c.title}
          </button>
        ))}
      </div>

      {products.loading ? (
        <ProductGridSkeleton />
      ) : products.error ? (
        <ErrorState error={products.error} onRetry={products.retry} />
      ) : products.data.length === 0 ? (
        <div className="empty">
          <div className="empty-emoji">🔍</div>
          <h3>No sweets found</h3>
          <p className="muted">Try a different search or category.</p>
          <button className="btn" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      ) : (
        <>
          <p className="muted small result-count">{products.data.length} item{products.data.length === 1 ? '' : 's'}</p>
          <div className="grid">
            {products.data.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </>
      )}
    </div>
  );
}
