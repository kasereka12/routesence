export function PageHead({ eyebrow, title, text, children }) {
  return (
    <div className="page-head">
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {text && <p className="page-head-text">{text}</p>}
        {children}
      </div>
    </div>
  );
}

export function Section({ children, alt, id, className = '' }) {
  return (
    <section id={id} className={`section ${alt ? 'section-alt' : ''} ${className}`}>
      <div className="container">{children}</div>
    </section>
  );
}

export function Title({ children, text }) {
  return (
    <div className="title">
      <h2>{children}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

export function Bullets({ items }) {
  return (
    <ul className="bullets">
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
}

export function Note({ children, box }) {
  return <p className={box ? 'note note-box' : 'note'}>{children}</p>;
}

export function TrustTag({ level }) {
  const label = { high: 'High', medium: 'Medium', low: 'Low' }[level];
  return <span className={`tag trust-${level}`}>Trust: {label}</span>;
}

export function DataTable({ columns, rows, caption }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} className={c.center ? 'center' : ''}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map((c, j) => <td key={c.key} className={`${c.center ? 'center' : ''} ${j === 0 ? 'strong' : ''}`}>{r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
