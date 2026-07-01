export function saveHotspots(data) {
  localStorage.setItem("hotspots", JSON.stringify(data));
}

export function getHotspots() {
  const data = localStorage.getItem("hotspots");
  return data ? JSON.parse(data) : null;
}

export function clearHotspots() {
  localStorage.removeItem("hotspots");
}