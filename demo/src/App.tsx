import { AREAS, LAYERS, TOPICS, type AreaId, type TopicId } from "./data";
import { mapStore, useMapState, visibleFeatures } from "./store";
import { MapView } from "./MapView";

const toYear = (v: string) => (v ? Number(v) : null);

export function App() {
  const s = useMapState();
  const toggle = (id: string) =>
    mapStore.set({ layerIds: s.layerIds.includes(id) ? s.layerIds.filter((x) => x !== id) : [...s.layerIds, id] });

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
        <div className="years">
          <label>משנה<input type="number" value={s.fromYear ?? ""} onChange={(e) => mapStore.set({ fromYear: toYear(e.target.value) })} /></label>
          <label>עד שנה<input type="number" value={s.toYear ?? ""} onChange={(e) => mapStore.set({ toYear: toYear(e.target.value) })} /></label>
        </div>
        {(Object.keys(TOPICS) as TopicId[]).map((topic) => (
          <details key={topic}>
            <summary style={{ color: TOPICS[topic].color }}>{TOPICS[topic].label}</summary>
            {LAYERS.filter((l) => l.topic === topic).map((l) => (
              <label className="check" key={l.id}>
                <input type="checkbox" checked={s.layerIds.includes(l.id)} onChange={() => toggle(l.id)} />{l.name}
              </label>
            ))}
          </details>
        ))}
        <button onClick={mapStore.clear}>ניקוי המפה</button>
        <p><strong>{visibleFeatures(s).length}</strong> נקודות על המפה</p>
      </aside>
      <MapView />
    </div>
  );
}
