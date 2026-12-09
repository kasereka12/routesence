import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Route, Ticket, MessageSquareWarning, BadgePercent, ClipboardList, Info, Bookmark } from 'lucide-react';
import Logo from './Logo.jsx';

export const NAV = [
  { to: '/plan', label: 'Plan a trip', icon: Route },
  { to: '/fares', label: 'Fares', icon: Ticket },
  { to: '/community', label: 'Community', icon: MessageSquareWarning },
  { to: '/pricing', label: 'Pricing', icon: BadgePercent },
  { to: '/survey', label: 'Survey', icon: ClipboardList },
  { to: '/about', label: 'About', icon: Info },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="RouteSense home">
          <Logo size={17} />
          <span>RouteSense</span>
        </Link>
        <nav id="main-nav" className={open ? 'nav open' : 'nav'} aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to}>
              <n.icon size={17} aria-hidden="true" /> {n.label}
            </NavLink>
          ))}
          <NavLink to="/my-trips" className="nav-trips">
            <Bookmark size={17} aria-hidden="true" /> My trips
          </NavLink>
        </nav>
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
