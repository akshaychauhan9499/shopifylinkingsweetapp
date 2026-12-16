import { useState } from 'react';
import { Link } from 'react-router';
import { formatMoney } from '@shared/shopify/index.js';
import { useCart } from '../context/CartContext.jsx';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const firstVariant = product.variants.find((v) => v.available && v.quantity !== 0) || product.variants[0];
  const totalStock = product.variants.every((v) => v.quantity != null) ? product.variants.reduce((n, v) => n + v.quantity, 0) : null;
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price.amount / product.compareAtPrice.amount) * 100)
    : 0;

  const quickAdd = async (e) => {
    e.preventDefault(); // the whole card is a link; don't navigate
    if (!firstVariant) return;
    setAdding(true);
    await addToCart(firstVariant.id, 1, product.title);
    setAdding(false);
  };

  return (
    <Link to={`/products/${product.handle}`} className="card">
      <div className="card-media">
        <ProductImage image={product.image} emoji={product.emoji} color={product.color} title={product.title} />
        {discount > 0 && <span className="tag tag-sale">-{discount}%</span>}
        {!product.available || totalStock === 0 ? (
          <span className="tag tag-out">Sold out</span>
        ) : totalStock != null && totalStock <= 10 ? (
          <span className="tag tag-low">Only {totalStock} left</span>
        ) : null}
      </div>
      <div className="card-body">
        {product.productType && <span className="eyebrow">{product.productType}</span>}
        <h3 className="card-title">{product.title}</h3>
        <div className="card-foot">
          <div className="price">
            <span className="muted small">from </span>
            {formatMoney(product.price)}
            {product.compareAtPrice && <s className="muted small"> {formatMoney(product.compareAtPrice)}</s>}
          </div>
          <button className="btn btn-sm" onClick={quickAdd} disabled={!product.available || totalStock === 0 || adding} aria-label={`Add ${product.title} to cart`}>
            {adding ? '…' : 'Add'}
          </button>
        </div>
      </div>
    </Link>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton-card" aria-hidden>
          <div className="skeleton skel-img" />
          <div className="card-body">
            <div className="skeleton skel-line" />
            <div className="skeleton skel-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="empty">
      <div className="empty-emoji">😕</div>
      <h3>We couldn&apos;t load the sweets</h3>
      <p className="muted">{error?.message}</p>
      {onRetry && <button className="btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}
