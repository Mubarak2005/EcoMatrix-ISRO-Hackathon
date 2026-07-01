import { Link } from "react-router-dom";
import {
  Satellite,
  Flame,
  Sparkles,
  LayoutGrid,
  ArrowRight,
  Map,
  Thermometer,
} from "lucide-react";

const features = [
  {
    icon: Satellite,
    title: "Satellite LST Analysis",
    description:
      "Processes Landsat 8 thermal band imagery via Google Earth Engine to derive precise Land Surface Temperature across the city.",
    accent: "cyan",
  },
  {
    icon: Flame,
    title: "Heat Hotspot Detection",
    description:
      "Statistically identifies anomalous heat-stress pixels and ranks the most affected localities for targeted intervention.",
    accent: "red",
  },
  {
    icon: Sparkles,
    title: "AI Cooling Recommendations",
    description:
      "Maps hotspot drivers — vegetation, built-up density, albedo — to a ranked set of cooling strategies with estimated impact.",
    accent: "emerald",
  },
  {
    icon: LayoutGrid,
    title: "Scenario-Based Planning",
    description:
      "Lets planners compare intervention scenarios and forecast temperature reduction before committing municipal resources.",
    accent: "orange",
  },
];

const accentMap = {
  cyan: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20 group-hover:shadow-glow",
  red: "text-red-400 bg-red-400/10 border-red-400/20 group-hover:shadow-glow-heat",
  emerald:
    "text-emerald-400 bg-emerald-400/10 border-emerald-400/20 group-hover:shadow-glow-emerald",
  orange: "text-orange-400 bg-orange-400/10 border-orange-400/20",
};

export default function Home() {
  return (
    <div>
      <div className="relative h-screen flex items-center justify-center">
        <h1 className="h-full w-1/2 text-4xl flex justify-center items-center text-center font-display font-bold">
          Urban Heat Mitigation and cooling strategies via Artificial
          Intelligence and Machine Learning (AIML)
        </h1>
      </div>
    </div>
  );
}
