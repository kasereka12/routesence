import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { NAV } from './Header.jsx';
import db from '../data/routesense.json';

export default function Footer() {
  const { brand } = db;
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand">
            <Logo size={16} />
            <span>{brand.name}</span>
          </div>
          <p className="footer-slogan">{brand.slogan}</p>
          <p className="muted-light">{brand.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="footer-h">RouteSense</h2>
          <ul className="footer-links">
            {NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
            <li><Link to="/my-trips">My trips</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="footer-h">Information</h2>
          <ul className="footer-links">
            <li><Link to="/about#faq">Questions</Link></li>
            <li><Link to="/about#sources">Sources of the fares</Link></li>
            <li><Link to="/about#partners">Operators, schools, companies</Link></li>
          </ul>
          <p className="muted-light small mt-s">{brand.checked}. Prices are estimates.</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>{brand.project} | {brand.school}</span>
        <span>Website by {brand.creators.join(' and ')}</span>
      </div>
    </footer>
  );
}
