import {
  Thermometer,
  TrendingUp,
  TrendingDown,
  Flame,
  Download,
  Map as MapIcon,
  BarChart3,
  Wind,
} from "lucide-react";
import StatCard from "../components/StatCard.jsx";
import HeatMap from "../components/HeatMap.jsx";
import HotspotChart from "../components/HotspotChart.jsx";
import CoolingChart from "../components/CoolingChart.jsx";
import HotspotTable from "../components/HotspotTable.jsx";
// import { lstStats } from "../data/mockData.js";
import FindCity from "../components/FindCity.jsx";
import { useCityData } from "../context/CityDataContext";
import HeatAnalytics from '../components/HeatAnalytics';

export default function Dashboard() {
  const { cityData } = useCityData();
  const selectedCity = cityData[0];
  // console.log("Selected City:", selectedCity);
  return (
    <div className="bg-grid">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
              Dashboard
            </h1>
          </div>
        </div>
        <FindCity />

        {/* Stat cards */}

        {/* Map */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <MapIcon className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display font-semibold text-white text-lg">
              Heat Stress Map —{" "}
              {selectedCity?.displayName?.replace(/\b\w/g, (char) =>
                char.toUpperCase(),
              ) || "No city selected"}
            </h2>
          </div>
          <HeatMap />
          <HeatAnalytics />
          {/* <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
            <StatCard
              icon={Thermometer}
              label="Average LST"
              value={lstStats.average}
              unit="°C"
              accent="cyan"
            />
            <StatCard
              icon={TrendingUp}
              label="Maximum LST"
              value={lstStats.maximum}
              unit="°C"
              accent="red"
            />
            <StatCard
              icon={TrendingDown}
              label="Minimum LST"
              value={lstStats.minimum}
              unit="°C"
              accent="emerald"
            />
            <StatCard
              icon={Flame}
              label="Hotspots Detected"
              value={lstStats.hotspotsDetected}
              unit=""
              accent="orange"
            />
          </div> */}
        </div>

       
        {/* <div className="grid lg:grid-cols-2 gap-6 mb-10">
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <h2 className="font-display font-semibold text-white text-base">
                Top 10 Hotspot Temperatures
              </h2>
            </div>
            <p className="text-xs text-slate-500 mb-2">
              Ranked by Land Surface Temperature (°C)
            </p>
            <HotspotChart />
          </div>
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-1">
              <Wind className="w-4 h-4 text-emerald-400" />
              <h2 className="font-display font-semibold text-white text-base">
                Cooling Strategy Impact
              </h2>
            </div>
            <p className="text-xs text-slate-500 mb-2">
              Estimated temperature reduction per intervention
            </p>
            <CoolingChart />
          </div>
        </div> */}

        
        {/* <div className="mb-10">
          <h2 className="font-display font-semibold text-white text-lg mb-4">
            Top 10 Hotspot Localities
          </h2>
          <HotspotTable />
        </div> */}

        
      </div>
    </div>
  );
}
