import { Link } from 'react-router-dom';
import { Check, ArrowRight, Gift, PiggyBank } from 'lucide-react';
import { PageHead, Section, Note } from '../components/ui.jsx';
import db from '../data/routesense.json';

const actions = {
  free: { to: '/plan', label: 'Plan a trip' },
  student: { to: '/survey', label: 'Tell us your price' },
  plus: { to: '/survey', label: 'Tell us your price' },
  pro: { to: '/about#partners', label: 'Partnerships' },
};

export default function Pricing() {
  return (
    <>
      <PageHead eyebrow="Pricing" title="Free to start. Plus when you need more." text="The price of RouteSense itself, not the price of your trips." />
      <Section>
        <p className="offer"><Gift size={20} aria-hidden="true" /> {db.launchOffer}</p>
        <div className="plans">
          {db.plans.map((p) => (
            <div key={p.id} className={`plan ${p.highlight ? 'plan-hl' : ''}`}>
              <h2>{p.name}</h2>
              <p className="plan-price">{p.price}</p>
              <p className="muted small plan-period">{p.period || ' '}</p>
              <ul className="checks">
                {p.content.map((c) => <li key={c}><Check size={16} aria-hidden="true" /> {c}</li>)}
              </ul>
              <Link to={actions[p.id].to} className={`btn ${p.highlight ? 'btn-primary' : 'btn-outline'} full`}>
                {actions[p.id].label} <ArrowRight size={17} />
              </Link>
            </div>
          ))}
        </div>
        <Note>{db.plansNote}</Note>
      </Section>
      <Section alt>
        <div className="savings">
          <PiggyBank size={36} aria-hidden="true" />
          <div>
            <h2 className="h2">Why it pays</h2>
            <p>{db.savings}</p>
          </div>
        </div>
      </Section>
    </>
  );
}
