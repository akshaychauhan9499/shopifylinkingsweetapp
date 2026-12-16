import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { DEMO_PAYMENT_HINTS, formatMoney } from '@shared/shopify/index.js';
import { useCart } from '../context/CartContext.jsx';
import { useAccount } from '../context/AccountContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { BackIcon } from '../components/Icons.jsx';

const EMPTY = { firstName: '', lastName: '', email: '', phone: '', address1: '', address2: '', city: '', zip: '' };
const DRAFT_KEY = 'sweetshop.checkoutDraft';

function loadDraft() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') };
  } catch {
    return EMPTY;
  }
}

// Label, input and error message wired together for screen readers.
function Field({ name, label, error, value, onChange, ...props }) {
  const id = `f-${name}`;
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...props} />
      {error && <small id={`${id}-err`} className="err">{error}</small>}
    </div>
  );
}

export default function Checkout() {
  const { cart, loading, busy, placeOrder, refreshCart, shop } = useCart();
  const navigate = useNavigate();
  const account = useAccount();
  const [customer, setCustomer] = useState(loadDraft);

  // Signed-in customers: pre-fill from their Shopify profile.
  useEffect(() => {
    const p = account.profile;
    if (!p) return;
    setCustomer((c) => ({
      ...c,
      firstName: c.firstName || p.firstName,
      lastName: c.lastName || p.lastName,
      email: c.email || p.email,
      phone: c.phone || String(p.phone || '').replace(/\D/g, '').slice(-10),
      address1: c.address1 || p.address?.address1 || '',
      address2: c.address2 || p.address?.address2 || '',
      city: c.city || p.address?.city || '',
      zip: c.zip || p.address?.zip || '',
    }));
  }, [account.profile]);
  const [method, setMethod] = useState('card');
  const [card, setCard] = useState({ cardNumber: '', expiry: '', cvc: '', name: '' });
  const [upiId, setUpiId] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false); // keeps the page mounted while the cart empties after a successful order

  // Re-check live prices and stock when the checkout opens.
  useEffect(() => {
    refreshCart?.().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Remember delivery details (not payment details) for next time.
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(customer));
    } catch {
      /* ignore */
    }
  }, [customer]);

  if (loading) return <div className="container section"><div className="skeleton skel-img" style={{ height: 200 }} /></div>;
  if (!cart?.lines.length && !submitting) return <Navigate to="/cart" replace />;
  if (!cart?.lines.length) return <div className="container section empty"><div className="empty-emoji">⏳</div><h3>Placing your order…</h3></div>;

  const problems = cart.problems || [];
  const field = (name, label, props = {}) => (
    <Field name={name} label={label} error={errors[name]} value={customer[name]} onChange={(v) => setCustomer((c) => ({ ...c, [name]: v }))} {...props} />
  );

  const formatCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  const formatExpiry = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    const payment = method === 'card' ? { method, ...card } : method === 'upi' ? { method, upiId } : { method };
    setSubmitting(true);
    try {
      const order = await placeOrder({ customer, payment });
      account.signInWithToken(order.sessionToken); // shows the order under My account
      navigate('/order-confirmed', { replace: true, state: { order } });
    } catch (err) {
      setSubmitting(false);
      setErrors(err.fields || {});
      setFormError(err.message);
      if (err.status === 409) refreshCart?.();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="container section">
      <Link to="/cart" className="link back"><BackIcon width={18} height={18} /> Back to cart</Link>
      <h1 className="page-title">Checkout</h1>

      <div className="demo-pay-note" role="note">
        <strong>Demo payments</strong> — no real money is charged. Card <code>{DEMO_PAYMENT_HINTS.cardSuccess}</code> (any future
        expiry, any CVC) succeeds, <code>{DEMO_PAYMENT_HINTS.cardDecline}</code> is declined. UPI: <code>{DEMO_PAYMENT_HINTS.upiSuccess}</code>.
        {shop.mode === 'server' && ' When the server is connected to Shopify, your order appears in Shopify admin → Orders as a test order.'}
      </div>

      {formError && <div className="alert" role="alert">{formError}</div>}
      {problems.length > 0 && (
        <div className="alert" role="alert">{problems.map((p) => <div key={p.lineId}>{p.message}</div>)} <Link to="/cart">Update cart</Link></div>
      )}

      <form className="checkout-layout" onSubmit={submit} noValidate>
        <div className="checkout-main">
          <section className="panel pad">
            <h2 className="h3">Delivery details</h2>
            <div className="field-grid">
              {field('firstName', 'First name', { autoComplete: 'given-name', required: true })}
              {field('lastName', 'Last name', { autoComplete: 'family-name' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'email', required: true })}
              {field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel', inputMode: 'numeric', placeholder: '98765 43210', required: true })}
              <div className="span-2">{field('address1', 'Address', { autoComplete: 'address-line1', placeholder: 'House no, street, area', required: true })}</div>
              <div className="span-2">{field('address2', 'Landmark (optional)', { autoComplete: 'address-line2' })}</div>
              {field('city', 'City', { autoComplete: 'address-level2', required: true })}
              {field('zip', 'PIN code', { autoComplete: 'postal-code', inputMode: 'numeric', maxLength: 6, required: true })}
            </div>
          </section>

          <section className="panel pad">
            <h2 className="h3">Payment</h2>
            <div className="pay-tabs" role="radiogroup" aria-label="Payment method">
              {[
                ['card', '💳 Card'],
                ['upi', '📱 UPI'],
                ['cod', '💵 Cash on delivery'],
              ].map(([v, label]) => (
                <button type="button" key={v} role="radio" aria-checked={method === v} className={`chip ${method === v ? 'active' : ''}`} onClick={() => setMethod(v)}>
                  {label}
                </button>
              ))}
            </div>

            {method === 'card' && (
              <div className="field-grid">
                <div className="span-2">
                  <Field name="cardNumber" label="Card number (test cards only)" error={errors.cardNumber} inputMode="numeric" autoComplete="off" placeholder={DEMO_PAYMENT_HINTS.cardSuccess} value={card.cardNumber} onChange={(v) => setCard((c) => ({ ...c, cardNumber: formatCard(v) }))} />
                </div>
                <Field name="expiry" label="Expiry" error={errors.expiry} inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={card.expiry} onChange={(v) => setCard((c) => ({ ...c, expiry: formatExpiry(v) }))} />
                <Field name="cvc" label="CVC" error={errors.cvc} inputMode="numeric" autoComplete="off" placeholder="123" maxLength={4} value={card.cvc} onChange={(v) => setCard((c) => ({ ...c, cvc: v.replace(/\D/g, '') }))} />
                <button type="button" className="link fill-test" onClick={() => setCard({ cardNumber: DEMO_PAYMENT_HINTS.cardSuccess, expiry: '12/30', cvc: '123', name: '' })}>
                  Fill test card
                </button>
              </div>
            )}
            {method === 'upi' && (
              <Field name="upiId" label="UPI ID (demo)" error={errors.upiId} autoComplete="off" placeholder={DEMO_PAYMENT_HINTS.upiSuccess} value={upiId} onChange={setUpiId} />
            )}
            {method === 'cod' && <p className="muted">Pay in cash when your sweets arrive. The order is created as payment pending.</p>}
          </section>
        </div>

        <aside className="panel pad sticky checkout-summary">
          <h2 className="h3">Order summary</h2>
          <ul className="mini-lines">
            {cart.lines.map((l) => (
              <li key={l.id}>
                <ProductImage image={l.product.image} emoji={l.product.emoji} color={l.product.color} title={l.product.title} size="sm" />
                <div>
                  <strong>{l.product.title}</strong>
                  <span className="muted small">{l.variant.title} × {l.quantity}</span>
                </div>
                <span>{formatMoney(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-row"><span>Subtotal</span><span>{formatMoney(cart.subtotal)}</span></div>
          <div className="summary-row"><span>Delivery</span><span className="ok">Free</span></div>
          <div className="summary-row total"><span>Total</span><strong>{formatMoney(cart.total)}</strong></div>
          <button className="btn btn-block btn-lg" type="submit" disabled={busy || problems.length > 0}>
            {busy ? 'Processing payment…' : method === 'cod' ? `Place order · ${formatMoney(cart.total)}` : `Pay ${formatMoney(cart.total)}`}
          </button>
          <p className="muted small center">🔒 Demo checkout · no real payment</p>
        </aside>
      </form>
    </div>
  );
}
