import { useEffect, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";

function getColor(temp) {
  if (temp >= 50) return "#d73027";
  if (temp >= 45) return "#fc8d59";
  if (temp >= 40) return "#fee08b";
  if (temp >= 35) return "#91cf60";
  return "#4575b4";
}

function MapUpdater({ center, geojson }) {
  const map = useMap();

  useEffect(() => {
    if (geojson?.features?.length > 0) {
      const layer = L.geoJSON(geojson);
      const bounds = layer.getBounds();

      if (bounds.isValid()) {
        map.fitBounds(bounds, {
          padding: [25, 25],
          maxZoom: 13,
        });
      }
    } else {
      map.setView(center, 12);
    }
  }, [center, geojson, map]);

  return null;
}

export default function HeatMap() {
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    const loadData = () => {
      try {
        const savedAnalysis = JSON.parse(localStorage.getItem("analysis"));
        setAnalysis(savedAnalysis);
      } catch {
        setAnalysis(null);
      }
    };

    loadData();

    window.addEventListener("analysisUpdated", loadData);

    return () => {
      window.removeEventListener("analysisUpdated", loadData);
    };
  }, []);

  const hotspotGeojson = analysis?.geojson || null;

  const center = analysis?.center
    ? [Number(analysis.center.lat), Number(analysis.center.lng)]
    : [22.3072, 73.1812];

  return (
    <div className="rounded-2xl overflow-hidden border border-cyan-400/10 h-[420px] sm:h-[480px] relative z-0">
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <MapUpdater center={center} geojson={hotspotGeojson} />

        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {hotspotGeojson && (
          <GeoJSON
            key={JSON.stringify(hotspotGeojson)}
            data={hotspotGeojson}
            style={(feature) => {
              const temp = Number(feature?.properties?.temperature || 0);

              return {
                fillColor: getColor(temp),
                color: "#ffffff",
                weight: 0.6,
                fillOpacity: 0.65,
              };
            }}
            onEachFeature={(feature, layer) => {
              const props = feature.properties || {};
              const temp = Number(props.temperature || 0).toFixed(2);
              const risk = props.risk || "Unknown";

              layer.bindPopup(`
                <b>Hotspot Zone</b><br/>
                Temperature: ${temp}°C<br/>
                Risk: ${risk}
              `);
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}