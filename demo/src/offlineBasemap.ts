import L from "leaflet";
import type { FeatureCollection } from "geojson";
import data from "./basemap.json";

const STYLES: Record<string, L.PathOptions> = {
  land: { color: "#a8a290", weight: 1, fillColor: "#f3efe4", fillOpacity: 1 },
  lake: { color: "#8fb8cc", weight: 1, fillColor: "#cfe3ec", fillOpacity: 1 },
  border: { color: "#8a7f9a", weight: 1.5 },
  // Ceasefire, disputed and indefinite lines, as classified by Natural Earth
  disputed: { color: "#8a7f9a", weight: 1.5, dashArray: "5 4" },
};

// Local background (Natural Earth, public domain). It sits below the online tiles,
// so it shows only where they did not load.
export function addOfflineBasemap(map: L.Map) {
  const pane = map.createPane("offline");
  pane.style.zIndex = "100"; // Leaflet's tile pane is 200
  pane.setAttribute("aria-hidden", "true");

  L.geoJSON(data as FeatureCollection, {
    pane: "offline",
    interactive: false,
    style: (f) => STYLES[f?.properties.kind] ?? {},
    pointToLayer: (f, latlng) =>
      L.circleMarker(latlng, { pane: "offline", interactive: false, radius: 2, color: "#777" }).bindTooltip(
        f.properties.name,
        { pane: "offline", permanent: true, direction: "top", className: "city" },
      ),
  }).addTo(map);
}
