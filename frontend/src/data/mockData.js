// src/data/mockData.js
// -----------------------------------------------------------------------
// Centralized mock data for EcoMatrix.
// Structured to mirror the shape expected from the future FastAPI backend
// (e.g. GET /api/stats, GET /api/hotspots, GET /api/cooling-strategies,
// GET /api/recommendations). Swap the exported constants for fetch calls
// to those endpoints when the backend is ready — component code should
// not need to change.
// -----------------------------------------------------------------------

export const lstStats = {
  average: 44.2,
  maximum: 54.1,
  minimum: 28.3,
  hotspotsDetected: 10,
};

export const hotspots = [
  { rank: 1, area: 'North Vadodara', temp: 54.1, lat: 22.3450, lng: 73.1900 },
  { rank: 2, area: 'Karelibaug', temp: 53.6, lat: 22.3200, lng: 73.2050 },
  { rank: 3, area: 'Downtown Vadodara', temp: 52.8, lat: 22.3072, lng: 73.1812 },
  { rank: 4, area: 'Ajwa Road', temp: 50.9, lat: 22.3460, lng: 73.1700 },
  { rank: 5, area: 'Alkapuri', temp: 49.3, lat: 22.3140, lng: 73.1670 },
  { rank: 6, area: 'Waghodia Road', temp: 47.2, lat: 22.3100, lng: 73.2350 },
  { rank: 7, area: 'Makarpura', temp: 46.8, lat: 22.2700, lng: 73.1950 },
  { rank: 8, area: 'Manjalpur', temp: 44.6, lat: 22.2750, lng: 73.1850 },
  { rank: 9, area: 'Gotri', temp: 43.5, lat: 22.3150, lng: 73.1480 },
  { rank: 10, area: 'Tandalja', temp: 41.8, lat: 22.2900, lng: 73.1600 },
];

export const coolingStrategies = [
  { strategy: 'Cool Roofs', reduction: 3.8 },
  { strategy: 'Urban Greening', reduction: 3.2 },
  { strategy: 'High Albedo Pavement', reduction: 2.6 },
  { strategy: 'Green Roofs', reduction: 2.1 },
  { strategy: 'Water Bodies', reduction: 1.9 },
];

export const recommendations = {
  priorityZones: ['North Vadodara', 'Karelibaug', 'Downtown Vadodara'],
  mainDrivers: [
    'Low vegetation cover',
    'Dense built-up area',
    'High surface albedo imbalance',
    'Low water body coverage',
  ],
  recommendedActions: [
    'Deploy cool / reflective roofing in priority zones',
    'Large-scale tree plantation along arterial roads',
    'Reflective high-albedo pavement on major corridors',
    'Establish green corridors linking water bodies and parks',
  ],
};

export const methodologySteps = [
  {
    step: 1,
    title: 'Select City Boundary',
    description:
      'Define the administrative boundary of Vadodara city/district as the area of interest (AOI) for satellite data extraction.',
  },
  {
    step: 2,
    title: 'Fetch Landsat 8 LST Data',
    description:
      'Query Google Earth Engine for Landsat 8 Collection 2 Level-2 thermal imagery covering the AOI for the analysis period.',
  },
  {
    step: 3,
    title: 'Convert Thermal Band to Celsius',
    description:
      'Apply radiometric calibration and emissivity correction to convert the Band 10 thermal data into Land Surface Temperature in degrees Celsius.',
  },
  {
    step: 4,
    title: 'Identify Hotspot Pixels',
    description:
      'Apply a statistical threshold (e.g. mean + 1.5σ) across the LST raster to flag pixels exhibiting anomalous heat stress.',
  },
  {
    step: 5,
    title: 'Sample Known Localities',
    description:
      'Overlay locality boundaries on the hotspot raster and aggregate pixel values to derive representative temperatures per named area.',
  },
  {
    step: 6,
    title: 'Rank Top 10 Hotspots',
    description:
      'Sort sampled localities by mean LST to produce a ranked list of the most heat-stressed zones in the city.',
  },
  {
    step: 7,
    title: 'Generate AI Cooling Recommendations',
    description:
      'Feed hotspot characteristics (vegetation index, built-up density, albedo, water proximity) into a recommendation model to suggest targeted cooling interventions.',
  },
];
