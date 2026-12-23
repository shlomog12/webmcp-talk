import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { AREAS, STATUSES, TOPICS, type Feature } from "./data";
import { addOfflineBasemap } from "./offlineBasemap";
import { layerById, mapStore, useMapState, visibleFeatures } from "./store";

function popupContent(f: Feature, highlighted: boolean) {
  const el = document.createElement("div");
  el.dir = "rtl";
  const lines = [f.name, layerById.get(f.layerId)!.name, `שנה: ${f.year}`, `סטטוס: ${STATUSES[f.status]}`];
  if (f.units !== null) lines.push(`יחידות דיור: ${f.units}`);
  for (const line of lines) el.appendChild(document.createElement("div")).textContent = line;
  const button = el.appendChild(document.createElement("button"));
  button.textContent = highlighted ? "ביטול סימון" : "סימון על המפה";
  button.onclick = () => mapStore.toggleHighlight(f.id);
  return el;
}

export function MapView() {
  const state = useMapState();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);
  const points = useRef<L.LayerGroup>(null);

  useEffect(() => {
    // Canvas rendering, like real GIS apps: the points are not in the DOM.
    map.current = L.map(el.current!, { preferCanvas: true }).setView([31.9, 35.0], 8);
    addOfflineBasemap(map.current);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map.current);
    points.current = L.layerGroup().addTo(map.current);
    return () => void map.current?.remove();
  }, []);

  useEffect(() => {
    points.current!.clearLayers();
    for (const f of visibleFeatures(state)) {
      const color = TOPICS[layerById.get(f.layerId)!.topic].color;
      const on = state.highlighted.includes(f.id);
      L.circleMarker([f.lat, f.lng], on ? { radius: 11, color: "#111", weight: 4, fillColor: "#facc15", fillOpacity: 1 } : { radius: 6, color, fillOpacity: 0.7 })
        .bindPopup(() => popupContent(f, on))
        .addTo(points.current!);
    }
  }, [state]);

  useEffect(() => {
    if (state.area) map.current!.setView(AREAS[state.area].center as unknown as L.LatLngTuple, 11);
    else map.current!.setView([31.9, 35.0], 8);
  }, [state.area]);

  return <div className="map" ref={el} />;
}
