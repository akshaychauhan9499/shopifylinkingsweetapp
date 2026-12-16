import { Link, Navigate, useLocation } from 'react-router';
import { formatMoney } from '@shared/shopify/index.js';

export default function OrderConfirmed() {
  const order = useLocation().state?.order;
  if (!order) return <Navigate to="/" replace />;

  return (
    <div className="container section confirm">
      <div className="confirm-badge" aria-hidden>✅</div>
      <h1 className="page-title">Thank you! Order {order.name} is placed.</h1>
      <p className="muted">
        A confirmation would be sent to <strong>{order.email}</strong>.{' '}
        {order.source === 'shopify' ? 'You can see this order in Shopify admin → Orders (marked as a test order).' : 'Demo order (not sent to Shopify).'}
      </p>

      <div className="panel pad confirm-card">
        <div className="summary-row"><span>Order</span><strong>{order.name}</strong></div>
        <div className="summary-row"><span>Payment</span><span>{order.paymentLabel} · {order.financialStatus === 'PAID' ? 'Paid (demo)' : 'Pending'}</span></div>
        <ul className="mini-lines">
          {order.lines?.map((l, i) => (
            <li key={i}>
              <div><strong>{l.title}</strong><span className="muted small">{l.variant} × {l.quantity}</span></div>
              <span>{formatMoney(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="summary-row total"><span>Total</span><strong>{formatMoney(order.total)}</strong></div>
      </div>

      <div className="row-gap">
        <Link to="/account" className="btn btn-lg btn-ghost">View my orders</Link>
        <Link to="/shop" className="btn btn-lg">Continue shopping</Link>
      </div>
    </div>
  );
}
