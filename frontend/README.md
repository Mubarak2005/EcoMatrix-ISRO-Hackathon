# EcoMatrix — Urban Heat Intelligence Dashboard

ISRO Hackathon prototype: AI-powered urban heat hotspot detection and cooling
strategy dashboard for Vadodara, built with satellite-derived Land Surface
Temperature (LST) data.

## Tech Stack

- React 18 + Vite
- Tailwind CSS
- React Router DOM
- Recharts
- React Leaflet (dark/satellite-style tiles via CARTO)
- Lucide React icons

## Folder Structure

```
ecomatrix/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── data/
│   │   └── mockData.js          # all mock data — swap with API calls later
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── StatCard.jsx
│   │   ├── HeatMap.jsx
│   │   ├── HotspotChart.jsx
│   │   ├── CoolingChart.jsx
│   │   ├── HotspotTable.jsx
│   │   ├── RecommendationPanel.jsx
│   │   └── MethodologyStep.jsx
│   └── pages/
│       ├── Home.jsx
│       ├── Dashboard.jsx
│       └── Methodology.jsx
```

## Setup

```bash
npm install
npm run dev
```

Then open the printed local URL (typically http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## Connecting a Future FastAPI Backend

All mock data lives in `src/data/mockData.js`, exported as plain constants
(`lstStats`, `hotspots`, `coolingStrategies`, `recommendations`,
`methodologySteps`). To wire up a real backend later:

1. Replace the constant exports with `fetch` calls to your FastAPI endpoints,
   e.g. `GET /api/stats`, `GET /api/hotspots`, `GET /api/cooling-strategies`,
   `GET /api/recommendations`.
2. Wrap consumers (`Dashboard.jsx`, etc.) with `useState`/`useEffect` (or
   React Query) to load data asynchronously — component props and shapes are
   already designed to match the mock data structure, so no UI changes
   should be required.
3. Keep the same field names (`area`, `temp`, `lat`, `lng`, `strategy`,
   `reduction`, etc.) in your API responses to avoid touching component code.
