import { useEffect, useState } from "react";
import { useCityData } from "../context/CityDataContext";

export default function FindCity() {
  const [city, setCity] = useState("");
  const [cityData, setCityData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { updateCityData, clearCityData } = useCityData();

  useEffect(() => {
    const savedData = JSON.parse(localStorage.getItem("cityData")) || [];
    setCityData(savedData);
  }, []);

  const fetchCityData = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `http://127.0.0.1:8000/analyze-city?city=${encodeURIComponent(city)}`
      );

      const data = await response.json();

      if (data.error) {
        setError(data.error);
        return;
      }

      localStorage.setItem("hotspotGeojson", JSON.stringify(data.geojson));
      localStorage.setItem("analysis", JSON.stringify(data));

      const newData = {
        id: Date.now(),
        city: data.city || city,
        displayName: data.city || city,
        latitude: data.center?.lat || 22.3072,
        longitude: data.center?.lng || 73.1812,
        temperature: data.average_temperature || 0,
        date: new Date().toLocaleString(),
      };

      const updatedData = [newData];

      setCityData(updatedData);
      updateCityData(updatedData);

      window.dispatchEvent(new Event("cityDataUpdated"));
      window.dispatchEvent(new Event("hotspotGeojsonUpdated"));

      setCity("");
    } catch (err) {
      console.error(err);
      setError("Backend not running or something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setCityData([]);
    clearCityData();
    localStorage.removeItem("hotspotGeojson");
    localStorage.removeItem("analysis");
  };

  return (
    <div className="text-white mb-10 w-full font-display">
      <form
        onSubmit={fetchCityData}
        className="p-6 rounded-xl border border-cyan-500/20"
      >
        <label className="block mb-2 text-slate-300">Enter City Name</label>

        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Example: Vadodara"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1 bg-slate-800 rounded-lg px-4 py-3 outline-none border border-slate-700 focus:border-cyan-400"
          />

          <button
            disabled={loading}
            className="bg-emerald-400/10 hover:bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 px-6 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? "Fetching..." : "Fetch"}
          </button>
        </div>

        {error && <p className="text-red-400 mt-4">{error}</p>}
      </form>
    </div>
  );
}