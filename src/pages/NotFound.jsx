import { Link } from 'react-router-dom';
import { Home, MapPinOff } from 'lucide-react';
import { Section } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <Section>
      <div className="empty">
        <MapPinOff size={40} aria-hidden="true" />
        <h1>Page not found</h1>
        <p className="muted">This route does not exist.</p>
        <Link to="/" className="btn btn-primary"><Home size={18} /> Home</Link>
      </div>
    </Section>
  );
}
