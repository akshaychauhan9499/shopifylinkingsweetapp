import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';

// Tells you where the products come from: live Shopify, the server's demo data, or offline demo.
export default function DemoBanner() {
  const { shop } = useCart();
  const [hidden, setHidden] = useState(false);
  const [status, setStatus] = useState(shop.mode === 'server' ? null : { source: shop.mode });

  useEffect(() => {
    if (shop.mode !== 'server') return;
    shop
      .health()
      .then(setStatus)
      .catch((e) => setStatus({ source: 'down', error: e.message }));
  }, [shop]);

  if (hidden || !status) return null;

  let content;
  let tone = 'warn';
  if (status.source === 'shopify') {
    tone = 'ok';
    content = <span>🟢 Live from Shopify: <strong>{status.shopName}</strong> · {status.products} products · demo payments</span>;
  } else if (status.source === 'demo' && shop.mode === 'server') {
    content = <span><strong>Demo data</strong>: the server has no Shopify credentials yet. Add the Client secret to <code>server/.env</code> and restart it to load your Shopify products.</span>;
  } else if (status.source === 'down') {
    tone = 'err';
    content = <span>⚠️ {status.error}</span>;
  } else if (status.source === 'demo') {
    content = <span><strong>Demo mode</strong>: sample sweets. Set <code>VITE_API_URL</code> in <code>web/.env.local</code> to use the Shopify server.</span>;
  } else {
    return null; // Storefront API mode: nothing to explain
  }

  return (
    <div className={`demo-banner banner-${tone}`} role="status">
      {content}
      <button onClick={() => setHidden(true)} aria-label="Dismiss">✕</button>
    </div>
  );
}
