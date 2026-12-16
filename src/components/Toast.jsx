import { useCart } from '../context/CartContext.jsx';

export default function Toast() {
  const { toast } = useCart();
  if (!toast) return null;
  return (
    <div key={toast.id} className={`toast ${toast.tone === 'error' ? 'toast-error' : ''}`} role="status" aria-live="polite">
      {toast.message}
    </div>
  );
}
