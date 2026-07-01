import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import { CityDataProvider } from "./context/CityDataContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CityDataProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </CityDataProvider>
  </React.StrictMode>
);