import { Link } from 'react-router';
import { formatMoney } from '@shared/shopify/index.js';
import { useCart } from '../context/CartContext.jsx';
import ProductImage from './ProductImage.jsx';
import QuantityStepper from './QuantityStepper.jsx';
import { TrashIcon } from './Icons.jsx';

// Cart line list + totals, used by both the slide-out drawer and the /cart page.
export function CartLines({ onNavigate }) {
  const { cart, busy, updateLine, removeLine } = useCart();
  const problems = Object.fromEntries((cart.problems || []).map((p) => [p.lineId, p.message]));
  return (
    <ul className="lines">
      {cart.lines.map((line) => (
        <li key={line.id} className="line">
          <Link to={`/products/${line.product.handle}`} onClick={onNavigate} className="line-img">
            <ProductImage image={line.product.image} emoji={line.product.emoji} color={line.product.color} title={line.product.title} size="sm" />
          </Link>
          <div className="line-info">
            <Link to={`/products/${line.product.handle}`} onClick={onNavigate} className="line-title">{line.product.title}</Link>
            {line.variant.title !== 'Default Title' && <span className="muted small">{line.variant.title}</span>}
            <div className="line-actions">
              <QuantityStepper small value={line.quantity} min={0} max={line.maxQuantity ?? 99} disabled={busy} onChange={(q) => updateLine(line.id, q)} />
              <button className="icon-btn subtle" onClick={() => removeLine(line.id)} disabled={busy} aria-label={`Remove ${line.product.title}`}>
                <TrashIcon width={18} height={18} />
              </button>
            </div>
            {problems[line.id] && <small className="err">{problems[line.id]}</small>}
          </div>
          <strong className="line-price">{formatMoney(line.lineTotal)}</strong>
        </li>
      ))}
    </ul>
  );
}

export function CartSummary() {
  const { cart, busy, checkout, shop } = useCart();
  const blocked = (cart.problems || []).length > 0;
  return (
    <div className="summary">
      <div className="summary-row"><span>Subtotal</span><strong>{formatMoney(cart.subtotal)}</strong></div>
      <p className="muted small">{shop.checkoutMode === 'hosted' ? 'Shipping, taxes and discount codes are calculated at checkout.' : 'Free delivery · demo payments (no real money).'}</p>
      {blocked && <p className="err small">Fix the items marked above to continue.</p>}
      <button className="btn btn-block btn-lg" onClick={checkout} disabled={busy || blocked}>
        Checkout · {formatMoney(cart.total)}
      </button>
    </div>
  );
}

export function EmptyCart({ onNavigate }) {
  return (
    <div className="empty">
      <div className="empty-emoji">🛍️</div>
      <h3>Your sweet box is empty</h3>
      <p className="muted">Add some ladoos, barfis or a festive gift box.</p>
      <Link to="/shop" className="btn" onClick={onNavigate}>Browse sweets</Link>
    </div>
  );
}
