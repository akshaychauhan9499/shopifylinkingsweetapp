import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { formatMoney } from '@shared/shopify/index.js';
import { useAccount } from '../context/AccountContext.jsx';

const STATUS_TEXT = {
  PAID: 'Paid', PENDING: 'Payment pending', AUTHORIZED: 'Authorized', REFUNDED: 'Refunded', PARTIALLY_REFUNDED: 'Partly refunded', VOIDED: 'Voided',
  UNFULFILLED: 'Preparing', FULFILLED: 'Delivered', PARTIALLY_FULFILLED: 'Partly shipped', IN_PROGRESS: 'Being prepared', ON_HOLD: 'On hold', SCHEDULED: 'Scheduled',
};
const nice = (s) => STATUS_TEXT[s] || (s ? s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ') : '');
const date = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Account() {
  const account = useAccount();
  if (!account.supported) {
    return (
      <div className="container section empty">
        <div className="empty-emoji">👤</div>
        <h3>Accounts need the shop server</h3>
        <p className="muted">Set <code>VITE_API_URL</code> in <code>web/.env.local</code>.</p>
      </div>
    );
  }
  if (account.loading) return <div className="container section"><div className="skeleton skel-img" style={{ height: 220 }} /></div>;
  return account.signedIn ? <SignedIn /> : <SignIn />;
}

function SignIn() {
  const { login } = useAccount();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, phone);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section account-signin">
      <h1 className="page-title">My account</h1>
      <form className="panel pad signin-card" onSubmit={submit} noValidate>
        <h2 className="h3">Sign in to see your orders</h2>
        <p className="muted small">Use the <strong>email</strong> and <strong>mobile number</strong> you entered when you placed an order. Your details are looked up in our Shopify store.</p>
        {error && !error.fields && <div className="alert" role="alert">{error.message}</div>}
        <div className={`field ${error?.fields?.email ? 'has-error' : ''}`}>
          <label htmlFor="li-email">Email</label>
          <input id="li-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error?.fields?.email} />
          {error?.fields?.email && <small className="err">{error.fields.email}</small>}
        </div>
        <div className={`field ${error?.fields?.phone ? 'has-error' : ''}`}>
          <label htmlFor="li-phone">Mobile number</label>
          <input id="li-phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!error?.fields?.phone} />
          {error?.fields?.phone && <small className="err">{error.fields.phone}</small>}
        </div>
        <button className="btn btn-block btn-lg" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
        <p className="muted small center">New here? Place your first order and you’ll be signed in automatically.</p>
      </form>
    </div>
  );
}

function SignedIn() {
  const { profile, logout, updateProfile, getOrders, error: accountError } = useAccount();
  const [orders, setOrders] = useState(null);
  const [ordersError, setOrdersError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: profile.firstName, lastName: profile.lastName, phone: profile.phone });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    getOrders().then(setOrders).catch(setOrdersError);
  }, [getOrders]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await updateProfile(form);
      setEditing(false);
    } catch (err) {
      setSaveError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container section">
      <div className="account-head">
        <div>
          <h1 className="page-title">Hi, {profile.firstName || profile.name || 'there'} 👋</h1>
          <p className="muted">Your profile and orders, straight from our Shopify store.</p>
        </div>
        <button className="btn btn-ghost" onClick={logout}>Sign out</button>
      </div>
      {accountError && <div className="alert">{accountError}</div>}

      <div className="account-layout">
        <section className="panel pad">
          <div className="section-head"><h2 className="h3">My profile</h2>{!editing && <button className="link" onClick={() => setEditing(true)}>Edit</button>}</div>
          {editing ? (
            <form onSubmit={save} className="profile-form" noValidate>
              {saveError && <div className="alert">{saveError.message}</div>}
              <div className="field"><label htmlFor="pf-first">First name</label><input id="pf-first" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} /></div>
              <div className="field"><label htmlFor="pf-last">Last name</label><input id="pf-last" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} /></div>
              <div className={`field ${saveError?.fields?.phone ? 'has-error' : ''}`}><label htmlFor="pf-phone">Mobile number</label><input id="pf-phone" type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></div>
              <div className="row-gap">
                <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save to Shopify'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <dl className="profile-list">
              <dt>Name</dt><dd>{profile.name || '—'}</dd>
              <dt>Email</dt><dd>{profile.email}</dd>
              <dt>Mobile</dt><dd>{profile.phone || '—'}</dd>
              <dt>Address</dt><dd>{profile.address ? `${profile.address.address1}${profile.address.address2 ? ', ' + profile.address.address2 : ''}, ${profile.address.city} ${profile.address.zip}` : '—'}</dd>
              <dt>Orders</dt><dd>{profile.ordersCount}</dd>
              <dt>Total spent</dt><dd>{formatMoney(profile.amountSpent) || '—'}</dd>
              {profile.since && (<><dt>Customer since</dt><dd>{date(profile.since)}</dd></>)}
            </dl>
          )}
        </section>

        <section className="panel pad">
          <h2 className="h3">My orders</h2>
          {ordersError ? (
            <div className="alert">{ordersError.message}</div>
          ) : !orders ? (
            <div className="skeleton" style={{ height: 120 }} />
          ) : orders.length === 0 ? (
            <div className="empty small-empty"><p className="muted">No orders yet.</p><Link to="/shop" className="btn">Start shopping</Link></div>
          ) : (
            <ul className="order-list">
              {orders.map((o) => (
                <li key={o.id} className="order">
                  <button className="order-row" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                    <div>
                      <strong>Order {o.name}</strong>
                      <span className="muted small">{date(o.createdAt)} · {o.lines.reduce((n, l) => n + l.quantity, 0)} item(s){o.test ? ' · test' : ''}</span>
                    </div>
                    <div className="order-right">
                      <strong>{formatMoney(o.total)}</strong>
                      <span className="badges">
                        {o.cancelled ? <span className="pill-status err-pill">Cancelled</span> : <>
                          <span className={`pill-status ${o.financialStatus === 'PAID' ? 'ok-pill' : 'warn-pill'}`}>{nice(o.financialStatus)}</span>
                          <span className="pill-status">{nice(o.fulfillmentStatus)}</span>
                        </>}
                      </span>
                    </div>
                  </button>
                  {open === o.id && (
                    <div className="order-detail">
                      <ul className="mini-lines">
                        {o.lines.map((l, i) => (
                          <li key={i}>
                            {l.image ? <img src={l.image.url} alt="" className="order-thumb" /> : <span className="order-thumb">🍬</span>}
                            <div><strong>{l.title}</strong><span className="muted small">{l.variant ? `${l.variant} · ` : ''}× {l.quantity}</span></div>
                            <span>{formatMoney(l.lineTotal)}</span>
                          </li>
                        ))}
                      </ul>
                      {o.shippingAddress && <p className="muted small">Deliver to: {o.shippingAddress}</p>}
                      {o.paymentGateways.length > 0 && <p className="muted small">Payment: {o.paymentGateways.join(', ')}</p>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
