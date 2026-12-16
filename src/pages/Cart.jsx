import { useCart } from '../context/CartContext.jsx';
import { CartLines, CartSummary, EmptyCart } from '../components/CartLines.jsx';

export default function Cart() {
  const { cart, loading, count } = useCart();
  return (
    <div className="container section cart-page">
      <h1 className="page-title">Your box {count > 0 && <span className="muted">({count})</span>}</h1>
      {loading ? (
        <div className="skeleton skel-img" style={{ height: 160 }} />
      ) : cart?.lines.length ? (
        <div className="cart-layout">
          <div className="panel"><CartLines /></div>
          <div className="panel sticky"><CartSummary /></div>
        </div>
      ) : (
        <EmptyCart />
      )}
    </div>
  );
}
