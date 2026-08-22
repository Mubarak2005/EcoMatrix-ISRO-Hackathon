import { useEffect, useState } from "react";
import { useCityData } from "../context/CityDataContext";

export default function FindCity() {
  const [city, setCity] = useState("");
  const [cityData, setCityData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { updateCityData, clearCityData } = useCityData();

  // Backend URL from Vite environment variable
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const savedData =
      JSON.parse(localStorage.getItem("cityData")) || [];

    setCityData(savedData);
  }, []);

  const fetchCityData = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    if (!API_URL) {
      setError("Backend API URL is not configured.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/analyze-city?city=${encodeURIComponent(
          city.trim()
        )}`
      );

      const data = await response.json();

      // Handle HTTP errors from FastAPI
      if (!response.ok) {
        setError(
          data?.detail ||
            data?.error ||
            "Failed to analyze the city."
        );
        return;
      }

      if (data.error) {
        setError(data.error);
        return;
      }

      // Save analysis data
      localStorage.setItem(
        "hotspotGeojson",
        JSON.stringify(data.geojson)
      );

      localStorage.setItem(
        "analysis",
        JSON.stringify(data)
      );

      const newData = {
        id: Date.now(),
        city: data.city || city.trim(),
        displayName: data.city || city.trim(),
        latitude: data.center?.lat || 22.3072,
        longitude: data.center?.lng || 73.1812,
        temperature: data.average_temperature || 0,
        date: new Date().toLocaleString(),
      };

      const updatedData = [newData];

      setCityData(updatedData);
      updateCityData(updatedData);

      // Notify other components
      window.dispatchEvent(
        new Event("cityDataUpdated")
      );

      window.dispatchEvent(
        new Event("hotspotGeojsonUpdated")
      );

      setCity("");
    } catch (err) {
      console.error("City analysis error:", err);

      setError(
        "Unable to connect to the backend. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setCityData([]);
    clearCityData();

    localStorage.removeItem("cityData");
    localStorage.removeItem("hotspotGeojson");
    localStorage.removeItem("analysis");

    window.dispatchEvent(
      new Event("cityDataUpdated")
    );

    window.dispatchEvent(
      new Event("hotspotGeojsonUpdated")
    );
  };

  return (
    <div className="text-white mb-10 w-full font-display">
      <form
        onSubmit={fetchCityData}
        className="p-6 rounded-xl border border-cyan-500/20"
      >
        <label className="block mb-2 text-slate-300">
          Enter City Name
        </label>

        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Example: Vadodara"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setError("");
            }}
            className="flex-1 bg-slate-800 rounded-lg px-4 py-3 outline-none border border-slate-700 focus:border-cyan-400"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-400/10 hover:bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 px-6 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? "Fetching..." : "Fetch"}
          </button>
        </div>

        {error && (
          <p className="text-red-400 mt-4">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}