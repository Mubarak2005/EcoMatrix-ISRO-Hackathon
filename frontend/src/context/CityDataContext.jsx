import { createContext, useContext, useEffect, useState } from "react";

const CityDataContext = createContext(null);

export function CityDataProvider({ children }) {
  const [cityData, setCityData] = useState([]);

  useEffect(() => {
    const savedData = JSON.parse(localStorage.getItem("cityData")) || [];
    setCityData(savedData);
  }, []);

  const updateCityData = (data) => {
    localStorage.setItem("cityData", JSON.stringify(data));
    setCityData(data);
  };

  const clearCityData = () => {
    localStorage.removeItem("cityData");
    setCityData([]);
  };

  return (
    <CityDataContext.Provider value={{ cityData, updateCityData, clearCityData }}>
      {children}
    </CityDataContext.Provider>
  );
}

export function useCityData() {
  return useContext(CityDataContext);
}