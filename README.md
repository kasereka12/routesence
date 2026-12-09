# RouteSense - Choose Better. Move Smarter.

A smart urban mobility solution for Casablanca.
Smart Solution Project | EMSI Casablanca. Website by Emmanuel and Yann.

## Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production files in dist/
npm run preview   # serve dist/
```

## Pages

- `/` Home: trip search, the three classes, how it works.
- `/plan` Plan a trip: compare options, budget-first ranking, Smart Route Score, choose an option.
- `/fares` Real Casablanca fares and the trip price simulator.
- `/community` Report a delay or disruption, confirm reports (trust level).
- `/pricing` Free, Student Plus, Plus, Operators.
- `/survey` 15-question market research, results in percentages, CSV export.
- `/about` Mission, positioning, other apps, partners, roadmap, questions, sources.
- `/my-trips` Saved trips and monthly cost tracker.

## Data

- `src/data/routesense.json`: the JSON database (fares, modes, plans, survey, texts).
- `src/lib/pricing.js`: price formulas and Smart Route Score.
- `src/lib/places.js`: Casablanca places (coordinates from OpenStreetMap) and road routing with OSRM (free, no API key). Map: Leaflet + OpenStreetMap tiles.
- User data (trips, reports, survey answers) is saved in the browser (localStorage).
