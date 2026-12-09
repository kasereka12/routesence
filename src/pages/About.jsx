import { useState } from 'react';
import { Target, Eye, Building2, Plus, Minus, BookOpen, Check } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { PageHead, Section, Title, DataTable, Note, Bullets } from '../components/ui.jsx';
import db from '../data/routesense.json';

export default function About() {
  const { brand } = db;
  const [open, setOpen] = useState(0);
  return (
    <>
      <PageHead eyebrow="About" title={`${brand.name}: ${brand.slogan}`} text={brand.tagline} />

      <Section>
        <div className="about-top">
          <div className="brand-panel">
            <Logo size={56} />
            <p className="brand-panel-name">{brand.name}</p>
            <p className="brand-panel-slogan">{brand.slogan}</p>
          </div>
          <div className="stack">
            <div className="card accent-teal">
              <h2 className="card-title"><Target size={20} aria-hidden="true" /> Mission</h2>
              <p>{brand.mission}</p>
            </div>
            <div className="card accent-navy">
              <h2 className="card-title"><Eye size={20} aria-hidden="true" /> Vision</h2>
              <p>{brand.vision} Industry: {brand.industry}.</p>
            </div>
          </div>
        </div>
      </Section>

      <Section alt>
        <Title text="A positioning to test, not a proof of world novelty">What makes RouteSense different</Title>
        <div className="diff-list">
          {db.different.map((r) => (
            <div key={r.label} className="diff-row">
              <span className="diff-label">{r.label}</span>
              <span className="diff-text">{r.text}</span>
            </div>
          ))}
        </div>
        <Note>{db.differentNote}</Note>
      </Section>

      <Section>
        <Title text="Who already offers route planning?">RouteSense and other apps</Title>
        <DataTable
          caption="Other apps"
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'origin', label: 'Origin' },
            { key: 'product', label: 'Main product' },
            { key: 'difference', label: 'Our difference' },
          ]}
          rows={db.competitors}
        />
      </Section>

      <Section alt id="partners">
        <div className="grid-2 align-start">
          <div>
            <Title>Operators, schools and companies</Title>
            <p>{db.partners.intro}</p>
            <ul className="checks mt-s">
              {db.partners.items.map((i) => <li key={i}><Check size={16} aria-hidden="true" /> {i}</li>)}
            </ul>
          </div>
          <div className="card accent-amber">
            <h3 className="card-title"><Building2 size={20} aria-hidden="true" /> Data partnership</h3>
            <p>{db.timesNote}</p>
          </div>
        </div>
      </Section>

      <Section>
        <Title text="Step by step, starting with one city">Our roadmap</Title>
        <ol className="roadmap">
          {db.roadmap.map((r, i) => (
            <li key={r.title}>
              <span className="circle-num">{i + 1}</span>
              <div>
                <h3>{r.title}</h3>
                <p className="muted">{r.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="closing">{db.future}</p>
      </Section>

      <Section alt id="faq">
        <Title>Questions</Title>
        <div className="faq">
          {db.faq.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span>{f.q}</span>
                    {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                  </button>
                </h3>
                <div id={`faq-${i}`} hidden={!isOpen}><p>{f.a}</p></div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="sources">
        <Title><BookOpen size={22} aria-hidden="true" /> Sources of the fares</Title>
        <Bullets items={db.sources} />
        <Note box>The RouteSense concept, its features, prices and strategy remain proposals to validate. Fares change: check the official websites.</Note>
      </Section>

      <Section alt>
        <div className="team">
          <h2 className="h2">The team</h2>
          <p>{brand.project} | {brand.school}</p>
          <p className="strong">Website by {brand.creators.join(' and ')}</p>
        </div>
      </Section>
    </>
  );
}
