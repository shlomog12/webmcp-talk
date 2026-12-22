import { useSyncExternalStore } from "react";
import { FEATURES, LAYERS, type AreaId } from "./data";

export interface MapState {
  layerIds: string[];
  area: AreaId | null;
  fromYear: number | null;
  toYear: number | null;
}

const EMPTY: MapState = { layerIds: [], area: null, fromYear: null, toYear: null };
let state = EMPTY;
const listeners = new Set<() => void>();

// The single source of truth: the UI and the agent tools both go through these functions.
export const mapStore = {
  get: () => state,
  set(patch: Partial<MapState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  clear: () => mapStore.set(EMPTY),
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};

export const visibleFeatures = (s: MapState) =>
  FEATURES.filter(
    (f) =>
      s.layerIds.includes(f.layerId) &&
      (!s.area || f.area === s.area) &&
      (!s.fromYear || f.year >= s.fromYear) &&
      (!s.toYear || f.year <= s.toYear),
  );

export const layerById = new Map(LAYERS.map((l) => [l.id, l]));
export const useMapState = () => useSyncExternalStore(mapStore.subscribe, mapStore.get);
