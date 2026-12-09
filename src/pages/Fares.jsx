import { PageHead, Section, DataTable, Note, Title } from '../components/ui.jsx';
import PriceSimulator from '../components/PriceSimulator.jsx';
import db from '../data/routesense.json';

export default function Fares() {
  return (
    <>
      <PageHead eyebrow="Fares" title="Real fares used by RouteSense" text={`In dirhams (MAD). ${db.brand.euro}. ${db.brand.checked}.`} />

      <Section>
        <Title text="Estimate the price of each option for your trip length.">Trip price simulator</Title>
        <PriceSimulator />
      </Section>

      <Section alt>
        <Title>Fares in Casablanca</Title>
        <DataTable
          caption="Real fares"
          columns={[
            { key: 'mode', label: 'Class / mode' },
            { key: 'price', label: 'Price (MAD)' },
            { key: 'note', label: 'Note' },
          ]}
          rows={db.fares}
        />
        <Note>{db.livePricesNote}</Note>
      </Section>

      <Section>
        <Title text="Estimated price for 3 km, 8 km and 15 km, in MAD">Price by class</Title>
        <DataTable
          caption="Price by class"
          columns={[
            { key: 'mode', label: 'Class / mode' },
            { key: 'k3', label: '3 km', center: true },
            { key: 'k8', label: '8 km', center: true },
            { key: 'k15', label: '15 km', center: true },
            { key: 'how', label: 'How it is calculated' },
          ]}
          rows={db.simulatorTable}
        />
        <Note box>Limits: {db.limits}</Note>
      </Section>
    </>
  );
}
