import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, TrainFront, CarTaxiFront, Wallet, MessageSquareWarning, ClipboardList, BadgePercent } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import TripForm, { DEFAULT_SEARCH, searchToParams } from '../components/TripForm.jsx';
import { Section } from '../components/ui.jsx';
import { resolvePlace } from '../lib/places.js';
import db from '../data/routesense.json';

export default function Home() {
  const { brand, home, plans } = db;
  const navigate = useNavigate();

  return (
    <>
      <section className="hero">
        <span className="hero-circle c1" aria-hidden="true" />
        <span className="hero-circle c2" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-text">
            <Logo size={44} />
            <h1>{brand.name}</h1>
            <p className="hero-slogan">{brand.slogan}</p>
            <p className="hero-tagline">{brand.tagline}</p>
            <p className="hero-meta mt-s">{brand.project} | {brand.school}</p>
            <p className="hero-meta">Website by {brand.creators.join(' and ')}</p>
          </div>
          <div className="hero-card">
            <h2>Plan a trip in Casablanca</h2>
            <TripForm onSubmit={(s) => navigate(`/plan?${searchToParams(s)}`)} />
          </div>
        </div>
      </section>

      <Section>
        <h2 className="h2">Popular trips</h2>
        <div className="popular-grid">
          {db.popular.map((p) => {
            const a = resolvePlace(p.from);
            const b = resolvePlace(p.to);
            return (
              <Link key={p.from + p.to} to={`/plan?${searchToParams({ ...DEFAULT_SEARCH, from: p.from, to: p.to })}`} className="popular-card">
                <span className="muted small">{a.area}</span>
                <strong>{a.name}</strong>
                <ArrowRight size={18} aria-hidden="true" className="c-teal" />
                <strong>{b.name}</strong>
                <span className="muted small">{b.area}</span>
              </Link>
            );
          })}
        </div>
      </Section>

      <section className="promo">
        <div className="container promo-inner">
          <div>
            <p className="promo-q">{home.promo.question}</p>
            <p>{home.promo.text}</p>
          </div>
          <div className="promo-figures" aria-label="8 km trip">
            <div><TrainFront size={26} aria-hidden="true" /><strong>8 DH</strong><span>Tramway</span></div>
            <div><CarTaxiFront size={26} aria-hidden="true" /><strong>22 DH</strong><span>Petit taxi</span></div>
            <div className="save"><Wallet size={26} aria-hidden="true" /><strong>14 DH</strong><span>Difference</span></div>
          </div>
          <Link to="/fares" className="btn btn-ghost">Price simulator <ArrowRight size={18} /></Link>
        </div>
      </section>

      <Section>
        <div className="grid-3">
          <Link to="/pricing" className="cta-card">
            <BadgePercent size={28} aria-hidden="true" />
            <span>
              <strong>Start free</strong>
              <span className="muted block">{plans[0].price}. {db.launchOffer}</span>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
          <Link to="/community" className="cta-card">
            <MessageSquareWarning size={28} aria-hidden="true" />
            <span>
              <strong>Report a delay</strong>
              <span className="muted block">Tell other travelers what happens on your line.</span>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
          <Link to="/survey" className="cta-card">
            <ClipboardList size={28} aria-hidden="true" />
            <span>
              <strong>Take our survey</strong>
              <span className="muted block">15 questions, about 3 minutes.</span>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </Section>
    </>
  );
}
