import { useEffect, useState } from "react";
import { AREAS, LAYERS, STATUSES, TOPICS, type AreaId, type Layer, type StatusId, type TopicId } from "./data";
import { mapStore, NO_FILTER, useMapState, visibleFeatures, type LayerFilter, type MapState } from "./store";
import { MapView } from "./MapView";

const toYear = (v: string) => (v ? Number(v) : null);

function LayerRow({ layer, filter }: { layer: Layer; filter?: LayerFilter }) {
  const toggle = () => {
    const { [layer.id]: current, ...others } = mapStore.get().layers;
    mapStore.set({ layers: current ? others : { ...others, [layer.id]: NO_FILTER } });
  };
  const update = (patch: Partial<LayerFilter>) =>
    mapStore.set({ layers: { ...mapStore.get().layers, [layer.id]: { ...filter!, ...patch } } });

  return (
    <div className="layer">
      <label className="check"><input type="checkbox" checked={!!filter} onChange={toggle} />{layer.name}</label>
      {filter && (
        <div className="filters" role="group" aria-label={`סינון: ${layer.name}`}>
          <label>משנה<input type="number" value={filter.fromYear ?? ""} onChange={(e) => update({ fromYear: toYear(e.target.value) })} /></label>
          <label>עד שנה<input type="number" value={filter.toYear ?? ""} onChange={(e) => update({ toYear: toYear(e.target.value) })} /></label>
          <label>סטטוס
            <select value={filter.status ?? ""} onChange={(e) => update({ status: (e.target.value || null) as StatusId | null })}>
              <option value="">הכל</option>
              {Object.entries(STATUSES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}

function TopicSection({ topic, active }: { topic: TopicId; active: MapState["layers"] }) {
  const layers = LAYERS.filter((l) => l.topic === topic);
  const hasActive = layers.some((l) => active[l.id]);
  const [open, setOpen] = useState(false);
  // Open when a layer is turned on from outside, so the user sees the filters an agent has set.
  useEffect(() => { if (hasActive) setOpen(true); }, [hasActive]);

  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary style={{ color: TOPICS[topic].color }}>{TOPICS[topic].label}</summary>
      {layers.map((l) => <LayerRow key={l.id} layer={l} filter={active[l.id]} />)}
    </details>
  );
}

export function App() {
  const s = useMapState();
  const visible = visibleFeatures(s);
  return (
    <div className="app">
      <aside>
        <h1>מפת שכבות</h1>
        <p className="note">דמו. כל הנתונים בדויים.</p>
        <label>אזור
          <select value={s.area ?? ""} onChange={(e) => mapStore.set({ area: (e.target.value || null) as AreaId | null })}>
            <option value="">כל הארץ</option>
            {Object.entries(AREAS).map(([id, a]) => <option key={id} value={id}>{a.label}</option>)}
          </select>
        </label>
        <button onClick={mapStore.clear}>ניקוי המפה</button>
        <p><strong>{Object.keys(s.layers).length}</strong> שכבות, <strong id="points">{visible.length}</strong> נקודות על המפה</p>
        <p>מסומנים: <span id="highlighted">{visible.filter((f) => s.highlighted.includes(f.id)).map((f) => f.name).join(", ") || "אין"}</span></p>
        {(Object.keys(TOPICS) as TopicId[]).map((topic) => <TopicSection key={topic} topic={topic} active={s.layers} />)}
      </aside>
      <MapView />
    </div>
  );
}
