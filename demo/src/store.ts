import { useSyncExternalStore } from "react";
import { FEATURES, LAYERS, type AreaId, type StatusId } from "./data";

// As in many GIS apps, every layer on the map has its own filter.
export interface LayerFilter {
  fromYear: number | null;
  toYear: number | null;
  status: StatusId | null;
}

export interface MapState {
  layers: Record<string, LayerFilter>; // the layers that are on, by id
  area: AreaId | null;
  highlighted: number[]; // ids of the projects marked on the map
}

export const NO_FILTER: LayerFilter = { fromYear: null, toYear: null, status: null };
const EMPTY: MapState = { layers: {}, area: null, highlighted: [] };
let state = EMPTY;
const listeners = new Set<() => void>();

// The single source of truth: the UI and the agent tools both go through these functions.
export const mapStore = {
  get: () => state,
  set(patch: Partial<MapState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  toggleHighlight(id: number) {
    const { highlighted } = state;
    mapStore.set({ highlighted: highlighted.includes(id) ? highlighted.filter((x) => x !== id) : [...highlighted, id] });
  },
  clear: () => mapStore.set(EMPTY),
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};

export const visibleFeatures = (s: MapState) =>
  FEATURES.filter((f) => {
    const filter = s.layers[f.layerId];
    return (
      filter &&
      (!s.area || f.area === s.area) &&
      (!filter.fromYear || f.year >= filter.fromYear) &&
      (!filter.toYear || f.year <= filter.toYear) &&
      (!filter.status || f.status === filter.status)
    );
  });

export const layerById = new Map(LAYERS.map((l) => [l.id, l]));
export const useMapState = () => useSyncExternalStore(mapStore.subscribe, mapStore.get);
