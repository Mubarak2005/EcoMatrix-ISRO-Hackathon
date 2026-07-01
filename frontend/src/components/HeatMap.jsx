import { useEffect, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";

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
      map.fitBounds(layer.getBounds());
    } else {
      map.setView(center, 12);
    }
  }, [center, geojson, map]);

  return null;
}

export default function HeatMap() {
  const [cityData, setCityData] = useState([]);
  const [hotspotGeojson, setHotspotGeojson] = useState(null);

  useEffect(() => {
    const loadData = () => {
      const savedCityData = JSON.parse(localStorage.getItem("cityData")) || [];
      const savedGeojson =
        JSON.parse(localStorage.getItem("hotspotGeojson")) || null;

      setCityData(savedCityData);
      setHotspotGeojson(savedGeojson);
    };

    loadData();

    window.addEventListener("cityDataUpdated", loadData);
    window.addEventListener("hotspotGeojsonUpdated", loadData);

    return () => {
      window.removeEventListener("cityDataUpdated", loadData);
      window.removeEventListener("hotspotGeojsonUpdated", loadData);
    };
  }, []);

  const center =
    cityData.length > 0
      ? [Number(cityData[0].latitude), Number(cityData[0].longitude)]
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
            style={(feature) => ({
              fillColor: getColor(Number(feature.properties.temperature)),
              color: "#ffffff",
              weight: 1,
              fillOpacity: 0.65,
            })}
            onEachFeature={(feature, layer) => {
              const temp = Number(feature.properties.temperature).toFixed(2);

              layer.bindPopup(`
                <b>Hotspot Zone</b><br/>
                Temperature: ${temp}°C
              `);
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}