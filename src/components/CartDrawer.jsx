import { useEffect } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { CartLines, CartSummary, EmptyCart } from './CartLines.jsx';
import { CloseIcon } from './Icons.jsx';

export default function CartDrawer() {
  const { drawerOpen, closeDrawer, cart, count } = useCart();

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeDrawer();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <div className={`drawer-wrap ${drawerOpen ? 'open' : ''}`} aria-hidden={!drawerOpen}>
      <div className="drawer-backdrop" onClick={closeDrawer} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Shopping cart">
        <div className="drawer-head">
          <h2>Your box {count > 0 && <span className="muted">({count})</span>}</h2>
          <button className="icon-btn" onClick={closeDrawer} aria-label="Close cart"><CloseIcon /></button>
        </div>
        {cart?.lines.length ? (
          <>
            <div className="drawer-body"><CartLines onNavigate={closeDrawer} /></div>
            <div className="drawer-foot"><CartSummary /></div>
          </>
        ) : (
          <div className="drawer-body"><EmptyCart onNavigate={closeDrawer} /></div>
        )}
      </aside>
    </div>
  );
}
