import { NavLink } from 'react-router';
import { useCart } from '../context/CartContext.jsx';
import { BagIcon, GridIcon, HomeIcon, UserIcon } from './Icons.jsx';

// App-style tab bar shown only on phones (see .bottom-nav in styles.css).
export default function BottomNav() {
  const { count } = useCart();
  return (
    <nav className="bottom-nav" aria-label="Mobile">
      <NavLink to="/" end><HomeIcon /><span>Home</span></NavLink>
      <NavLink to="/shop"><GridIcon /><span>Shop</span></NavLink>
      <NavLink to="/cart" className="bn-cart">
        <BagIcon />
        {count > 0 && <span className="badge">{count}</span>}
        <span>Cart</span>
      </NavLink>
      <NavLink to="/account"><UserIcon /><span>Account</span></NavLink>
    </nav>
  );
}
