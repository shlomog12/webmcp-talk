// All data here is fictional and generated, for demo purposes only.
export const AREAS = {
  north: { label: "צפון", center: [32.85, 35.3] },
  center: { label: "מרכז", center: [32.05, 34.88] },
  jerusalem: { label: "ירושלים", center: [31.78, 35.2] },
  south: { label: "דרום", center: [31.25, 34.8] },
} as const;

export const TOPICS = {
  real_estate: { label: "נדל״ן", color: "#c2410c", layers: ["התחדשות עירונית", "תוכניות בנייה", "עסקאות מגורים", "מכרזי קרקע", "היתרי בנייה", "דיור להשכרה", "מסחר ומשרדים", "שימור מבנים"] },
  transport: { label: "תחבורה", color: "#1d4ed8", layers: ["רכבת קלה", "צמתים מתוכננים", "שבילי אופניים", "נתיבי תחבורה ציבורית", "חניונים", "מחלפים"] },
  environment: { label: "סביבה", color: "#15803d", layers: ["פארקים", "ניטור אוויר", "מוקדי מחזור", "שמורות טבע", "שיקום נחלים"] },
  education: { label: "חינוך", color: "#7e22ce", layers: ["בתי ספר", "גני ילדים", "מעונות יום", "קמפוסים", "ספריות"] },
  infrastructure: { label: "תשתיות", color: "#0f766e", layers: ["קווי מים", "קווי ביוב", "רשת חשמל", "סיבים אופטיים", "תחנות שאיבה", "ניקוז"] },
  community: { label: "קהילה ובריאות", color: "#be185d", layers: ["מרפאות", "מרכזים קהילתיים", "מתקני ספורט", "בתי אבות", "תחנות חירום"] },
} as const;

export const STATUSES = { planned: "בתכנון", approved: "מאושר", active: "בביצוע", done: "הושלם" } as const;

export type AreaId = keyof typeof AREAS;
export type TopicId = keyof typeof TOPICS;
export type StatusId = keyof typeof STATUSES;
export interface Layer { id: string; name: string; topic: TopicId }
export interface Feature { id: number; layerId: string; area: AreaId; year: number; status: StatusId; lat: number; lng: number; name: string; units: number | null }

export const LAYERS: Layer[] = (Object.keys(TOPICS) as TopicId[]).flatMap((topic) =>
  TOPICS[topic].layers.map((name, i) => ({ id: `${topic}_${i + 1}`, name, topic })),
);

const statusIds = Object.keys(STATUSES) as StatusId[];
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const POINTS = LAYERS.flatMap((layer, l) =>
  (Object.keys(AREAS) as AreaId[]).flatMap((area, a) =>
    Array.from({ length: 8 }, (_, i) => ({
      id: l * 100 + a * 10 + i,
      layerId: layer.id,
      area,
      year: 2015 + Math.floor(random() * 12),
      status: statusIds[Math.floor(random() * statusIds.length)],
      lat: AREAS[area].center[0] + (random() - 0.5) * 0.25,
      lng: AREAS[area].center[1] + (random() - 0.5) * 0.25,
    })),
  ),
);

// Housing units exist only for real estate. The app shows them only in the popup of a point.
export const FEATURES: Feature[] = POINTS.map((p) => ({
  ...p,
  name: `פרויקט ${1000 + p.id}`,
  units: p.layerId.startsWith("real_estate") ? 20 + Math.floor(random() * 980) : null,
}));
