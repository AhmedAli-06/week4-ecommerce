import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconShoppingCart, IconLogout, IconUser, IconMenu, IconX } from '@tabler/icons-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const links = (
    <>
      <Link to="/shop" onClick={close}>Shop</Link>
      {user && <Link to="/orders" onClick={close}>Orders</Link>}
      {user?.role === 'admin' && <Link to="/admin/products" onClick={close}>Manage</Link>}
    </>
  );

  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link to="/" className="brand" onClick={close}>Goods</Link>
        <nav className="nav" aria-label="Primary">{links}</nav>
        <div className="nav-right">
          <Link to="/cart" className="icon-btn" aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
            <IconShoppingCart size={20} />
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          <ThemeToggle />
          {user ? (
            <button className="btn" onClick={() => { logout(); navigate('/'); }}>
              <IconLogout size={16} /> <span className="hide-sm">Sign out</span>
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary">
              <IconUser size={16} /> <span className="hide-sm">Sign in</span>
            </Link>
          )}
          <button
            className="icon-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <IconX size={20} /> : <IconMenu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile" onClick={close}>
          {links}
        </nav>
      )}
    </header>
  );
}
