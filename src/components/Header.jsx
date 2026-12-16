import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useCart } from '../context/CartContext.jsx';
import { BagIcon, SearchIcon, UserIcon } from './Icons.jsx';
import { useAccount } from '../context/AccountContext.jsx';

export default function Header() {
  const { count, openDrawer } = useCart();
  const account = useAccount();
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  const onSearch = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
  };

  return (
    <header className="header">
      <div className="container header-row">
        <Link to="/" className="logo" aria-label="Mithaas home">
          <span className="logo-mark">🍬</span>
          <span className="logo-text">Mithaas</span>
        </Link>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop">Shop all</NavLink>
          <NavLink to="/shop?collection=gift-boxes">Gift boxes</NavLink>
        </nav>

        <form className="search" role="search" onSubmit={onSearch}>
          <SearchIcon width={18} height={18} />
          <input type="search" placeholder="Search kaju katli, rasgulla…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search sweets" />
        </form>

        <Link to="/account" className="icon-btn account-btn" aria-label={account.signedIn ? `My account (${account.profile?.firstName || 'signed in'})` : 'Sign in / My account'}>
          <UserIcon />
          {account.signedIn && <span className="dot" aria-hidden />}
        </Link>
        <button className="icon-btn cart-btn" onClick={openDrawer} aria-label={`Open cart, ${count} items`}>
          <BagIcon />
          {count > 0 && <span className="badge">{count}</span>}
        </button>
      </div>
    </header>
  );
}
