// All data here is fictional and generated, for demo purposes only.
export const AREAS = {
  north: { label: "צפון", center: [32.85, 35.3] },
  center: { label: "מרכז", center: [32.05, 34.88] },
  jerusalem: { label: "ירושלים", center: [31.78, 35.2] },
  south: { label: "דרום", center: [31.25, 34.8] },
} as const;

export const TOPICS = {
  real_estate: { label: "נדל״ן", color: "#c2410c", layers: ["התחדשות עירונית", "תוכניות בנייה", "עסקאות מגורים", "מכרזי קרקע"] },
  transport: { label: "תחבורה", color: "#1d4ed8", layers: ["רכבת קלה", "צמתים מתוכננים", "שבילי אופניים"] },
  environment: { label: "סביבה", color: "#15803d", layers: ["פארקים", "ניטור אוויר", "מוקדי מחזור"] },
  education: { label: "חינוך", color: "#7e22ce", layers: ["בתי ספר", "גני ילדים"] },
} as const;

export type AreaId = keyof typeof AREAS;
export type TopicId = keyof typeof TOPICS;
export interface Layer { id: string; name: string; topic: TopicId }
export interface Feature { id: number; layerId: string; area: AreaId; year: number; lat: number; lng: number }

export const LAYERS: Layer[] = (Object.keys(TOPICS) as TopicId[]).flatMap((topic) =>
  TOPICS[topic].layers.map((name, i) => ({ id: `${topic}_${i + 1}`, name, topic })),
);

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export const FEATURES: Feature[] = LAYERS.flatMap((layer, l) =>
  (Object.keys(AREAS) as AreaId[]).flatMap((area, a) =>
    Array.from({ length: 6 }, (_, i) => ({
      id: l * 100 + a * 10 + i,
      layerId: layer.id,
      area,
      year: 2015 + Math.floor(random() * 12),
      lat: AREAS[area].center[0] + (random() - 0.5) * 0.25,
      lng: AREAS[area].center[1] + (random() - 0.5) * 0.25,
    })),
  ),
);
