import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { findVariant, formatMoney, stockLabel } from '@shared/shopify/index.js';
import { useCart } from '../context/CartContext.jsx';
import { useAsync } from '../useAsync.js';
import ProductImage from '../components/ProductImage.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import { ErrorState } from '../components/ProductCard.jsx';
import { BackIcon } from '../components/Icons.jsx';

export default function Product() {
  const { handle } = useParams();
  const { shop, addToCart, openDrawer } = useCart();
  const { data: product, loading, error, retry } = useAsync(() => shop.getProduct(handle), [handle]);

  const [selected, setSelected] = useState({});
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [imgIndex, setImgIndex] = useState(0);

  // Pre-select the first available variant's options when the product loads.
  useEffect(() => {
    if (!product) return;
    const first = product.variants.find((v) => v.available) || product.variants[0];
    setSelected(Object.fromEntries((first?.selectedOptions || []).map((o) => [o.name, o.value])));
    setQty(1);
    setImgIndex(0);
    document.title = `${product.title} · Mithaas`;
    return () => { document.title = 'Mithaas Sweet Shop'; };
  }, [product]);

  const variant = useMemo(() => (product ? findVariant(product, selected) : null), [product, selected]);

  if (loading) return <div className="container section"><div className="pdp skeleton-pdp"><div className="skeleton skel-img" /><div><div className="skeleton skel-line" /><div className="skeleton skel-line short" /></div></div></div>;
  if (error) return <div className="container section"><ErrorState error={error} onRetry={retry} /></div>;
  if (!product) {
    return (
      <div className="container section empty">
        <div className="empty-emoji">🍩</div>
        <h3>This sweet isn&apos;t on the menu</h3>
        <Link className="btn" to="/shop">Back to shop</Link>
      </div>
    );
  }

  const images = product.images.length ? product.images : [variant?.image || product.image].filter(Boolean);
  const shownImage = variant?.image && imgIndex === 0 ? variant.image : images[imgIndex];
  const price = variant?.price || product.price;
  const compare = variant?.compareAtPrice && variant.compareAtPrice.amount > price.amount ? variant.compareAtPrice : null;
  const canBuy = variant?.available && variant.quantity !== 0;
  const maxQty = variant?.quantity ?? 99;
  const stock = stockLabel(variant);

  const onAdd = async () => {
    setAdding(true);
    const ok = await addToCart(variant.id, qty, product.title);
    setAdding(false);
    if (ok) openDrawer();
  };

  return (
    <div className="container section">
      <Link to="/shop" className="link back"><BackIcon width={18} height={18} /> Back to shop</Link>
      <div className="pdp">
        <div className="pdp-media">
          <ProductImage image={shownImage} emoji={product.emoji} color={product.color} title={product.title} size="lg" />
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((img, i) => (
                <button key={img.url} className={i === imgIndex ? 'active' : ''} onClick={() => setImgIndex(i)} aria-label={`Image ${i + 1}`}>
                  <img src={img.url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          {product.productType && <span className="eyebrow">{product.productType}</span>}
          <h1 className="pdp-title">{product.title}</h1>
          <div className="pdp-price">
            {formatMoney(price)}
            {compare && <s className="muted">{formatMoney(compare)}</s>}
            {compare && <span className="tag tag-sale static">Save {Math.round((1 - price.amount / compare.amount) * 100)}%</span>}
          </div>

          {stock && <p className={`stock ${stock === 'Sold out' ? 'out' : stock.startsWith('Only') ? 'low' : 'ok'}`}>● {stock}{variant?.quantity != null && stock === 'In stock' ? ` (${variant.quantity} available)` : ''}</p>}

          {product.options.map((opt) => (
            <fieldset key={opt.name} className="option">
              <legend>{opt.name}: <strong>{selected[opt.name]}</strong></legend>
              <div className="option-values">
                {opt.values.map((value) => {
                  const v = findVariant(product, { ...selected, [opt.name]: value });
                  const soldOut = v && v.selectedOptions.find((o) => o.name === opt.name)?.value === value && !v.available;
                  return (
                    <button
                      key={value}
                      type="button"
                      className={`chip ${selected[opt.name] === value ? 'active' : ''} ${soldOut ? 'soldout' : ''}`}
                      onClick={() => { setSelected((s) => ({ ...s, [opt.name]: value })); setQty(1); }}
                      aria-pressed={selected[opt.name] === value}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div className="buy-row">
            <QuantityStepper value={qty} onChange={setQty} min={1} max={maxQty} disabled={!canBuy} />
            <button className="btn btn-lg btn-grow" onClick={onAdd} disabled={!canBuy || adding}>
              {!canBuy ? 'Sold out' : adding ? 'Adding…' : `Add to box · ${formatMoney({ ...price, amount: price.amount * qty })}`}
            </button>
          </div>

          {product.descriptionHtml ? (
            // descriptionHtml comes from your own Shopify admin, so it is trusted content.
            <div className="prose" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
          ) : (
            <p className="prose">{product.description}</p>
          )}

          <ul className="assurances">
            <li>🧈 Made fresh with pure desi ghee</li>
            <li>📦 Packed in food-safe, gift-ready boxes</li>
            <li>🗓️ Best consumed within 5 days</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
