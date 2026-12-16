import { Link } from 'react-router';
import { useCart } from '../context/CartContext.jsx';

export default function Footer() {
  const { shop } = useCart();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo"><span className="logo-mark">🍬</span><span className="logo-text">Mithaas</span></div>
          <p className="muted">Handmade Indian sweets, fresh every morning. Pure ghee, no shortcuts.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/shop">All sweets</Link>
          <Link to="/shop?collection=bengali-sweets">Bengali sweets</Link>
          <Link to="/shop?collection=sugar-free">Sugar-free</Link>
        </div>
        <div>
          <h4>Help</h4>
          <span className="muted">Same-day delivery in the city</span>
          <span className="muted">Secure checkout by Shopify</span>
        </div>
      </div>
      <div className="container footer-bottom muted">
        © {new Date().getFullYear()} Mithaas · {shop.mode === 'live' ? `Connected to ${shop.domain}` : 'Demo catalogue'}
      </div>
    </footer>
  );
}
