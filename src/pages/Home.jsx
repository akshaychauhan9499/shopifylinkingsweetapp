import { Link } from 'react-router';
import { useCart } from '../context/CartContext.jsx';
import { useAsync } from '../useAsync.js';
import ProductCard, { ErrorState, ProductGridSkeleton } from '../components/ProductCard.jsx';
import { ArrowIcon } from '../components/Icons.jsx';

const COLLECTION_EMOJI = ['🪔', '🍥', '🥜', '🎁', '🌿', '🍯', '🌼'];

export default function Home() {
  const { shop } = useCart();
  const collections = useAsync(() => shop.getCollections(), []);
  const bestSellers = useAsync(() => shop.getProducts({ sort: 'featured', first: 8 }), []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="pill">Fresh batch every morning</span>
            <h1>Handmade mithai,<br />delivered with love.</h1>
            <p className="lead">Pure-ghee ladoos, melt-in-the-mouth kaju katli and soft Bengali rasgullas — straight from our kitchen to your doorstep.</p>
            <div className="hero-cta">
              <Link to="/shop" className="btn btn-lg">Shop sweets <ArrowIcon width={18} height={18} /></Link>
              <Link to="/shop?collection=gift-boxes" className="btn btn-lg btn-ghost">Gift boxes</Link>
            </div>
            <ul className="perks">
              <li>🚚 Same-day delivery</li>
              <li>🧈 100% pure ghee</li>
              <li>🔒 Secure Shopify checkout</li>
            </ul>
          </div>
          <div className="hero-art" aria-hidden>
            <span className="float f1">🍬</span>
            <span className="float f2">🟠</span>
            <span className="float f3">🔷</span>
            <span className="float f4">🍯</span>
            <div className="hero-plate">🎁</div>
          </div>
        </div>
      </section>

      {(collections.loading || collections.error || collections.data?.length > 0) && (
      <section className="container section">
        <div className="section-head">
          <h2>Shop by category</h2>
          <Link to="/shop" className="link">View all <ArrowIcon width={16} height={16} /></Link>
        </div>
        {collections.error ? (
          <ErrorState error={collections.error} onRetry={collections.retry} />
        ) : (
          <div className="chips-scroll">
            {(collections.data || Array.from({ length: 5 }, () => null)).map((c, i) =>
              c ? (
                <Link key={c.id} to={`/shop?collection=${c.handle}`} className="cat">
                  <span className="cat-icon">
                    {c.image?.url ? <img src={c.image.url} alt="" /> : c.emoji || COLLECTION_EMOJI[i % COLLECTION_EMOJI.length]}
                  </span>
                  <span className="cat-title">{c.title}</span>
                </Link>
              ) : (
                <div key={i} className="cat"><span className="cat-icon skeleton" /><span className="skeleton skel-line" /></div>
              ),
            )}
          </div>
        )}
      </section>
      )}

      <section className="container section">
        <div className="section-head">
          <h2>Bestsellers</h2>
          <Link to="/shop" className="link">See more <ArrowIcon width={16} height={16} /></Link>
        </div>
        {bestSellers.loading ? (
          <ProductGridSkeleton count={4} />
        ) : bestSellers.error ? (
          <ErrorState error={bestSellers.error} onRetry={bestSellers.retry} />
        ) : (
          <div className="grid">
            {bestSellers.data.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      <section className="container section">
        <div className="promo">
          <div>
            <h2>Festive gifting, sorted 🎉</h2>
            <p>Curated boxes for Diwali, Raksha Bandhan, weddings and corporate gifting.</p>
          </div>
          <Link to="/shop?collection=gift-boxes" className="btn btn-light btn-lg">Explore gift boxes</Link>
        </div>
      </section>
    </>
  );
}
