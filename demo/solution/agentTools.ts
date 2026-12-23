import { AREAS, LAYERS, STATUSES, TOPICS, type AreaId, type StatusId, type TopicId } from "./data";
import { mapStore, visibleFeatures, type MapState } from "./store";

const areaIds = Object.keys(AREAS) as AreaId[];
const topicIds = Object.keys(TOPICS) as TopicId[];
const topicOptions = [...topicIds, "all"];
const statusIds = Object.keys(STATUSES) as StatusId[];

interface ProjectQuery {
  topic?: TopicId | "all";
  layerIds?: string[];
  area?: AreaId;
  fromYear?: number;
  toYear?: number;
  status?: StatusId;
}

const querySchema = {
  type: "object",
  properties: {
    topic: { type: "string", enum: topicOptions, description: "real_estate = נדל״ן, all = every topic" },
    layerIds: { type: "array", items: { type: "string", enum: LAYERS.map((l) => l.id) } },
    area: { type: "string", enum: areaIds, description: "Omit for the whole country" },
    fromYear: { type: "integer", description: "First year to include. For '2020 and later' pass only this" },
    toYear: { type: "integer", description: "Last year to include. Omit unless the user gave an end year" },
    status: { type: "string", enum: statusIds, description: "planned = בתכנון, approved = מאושר, active = בביצוע, done = הושלם" },
  },
};

function toMapState(input: ProjectQuery): MapState {
  const ids = input.layerIds?.length ? input.layerIds : LAYERS.filter((l) => input.topic === "all" || l.topic === input.topic).map((l) => l.id);
  const filter = { fromYear: input.fromYear ?? null, toYear: input.toYear ?? null, status: input.status ?? null };
  return { layers: Object.fromEntries(ids.map((id) => [id, filter])), area: input.area ?? null, highlighted: [] };
}

// Schemas are not enforced for us, so check the input and answer with something the agent can fix.
function validate(input: ProjectQuery): string | null {
  if (!input.topic && !input.layerIds?.length) return `Pass topic (${topicOptions.join(", ")}) or layerIds.`;
  if (input.topic && !topicOptions.includes(input.topic)) return `Unknown topic. Use one of: ${topicOptions.join(", ")}`;
  if (input.area && !areaIds.includes(input.area)) return `Unknown area. Use one of: ${areaIds.join(", ")}`;
  if (input.status && !statusIds.includes(input.status)) return `Unknown status. Use one of: ${statusIds.join(", ")}`;
  const unknown = input.layerIds?.filter((id) => !LAYERS.some((l) => l.id === id));
  if (unknown?.length) return `Unknown layer ids: ${unknown.join(", ")}. Call get_map_state for the list.`;
  return null;
}

export async function registerAgentTools(): Promise<void> {
  if (!window.isSecureContext) return;
  if (!("modelContext" in document)) await import("@w3c/webmcp-polyfill/auto");
  const context = (document as any).modelContext;

  await context.registerTool({
    name: "get_map_state",
    description: "Get what the user currently sees on the map, and the available areas and layers (ids and Hebrew names).",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: () => ({
      current: mapStore.get(),
      visiblePoints: visibleFeatures(mapStore.get()).length,
      areas: areaIds.map((id) => ({ id, name: AREAS[id].label })),
      layers: LAYERS,
    }),
  });

  await context.registerTool({
    name: "show_layers",
    description:
      "Show layers on the user's map, filtered by area, years and status. Replaces what is shown now. " +
      "Pass a topic for all its layers, or specific layerIds. " +
      "Only to answer a question about the data, use count_projects.",
    inputSchema: querySchema,
    execute: (input: ProjectQuery) => {
      const error = validate(input);
      if (error) return { ok: false, error };
      const next = toMapState(input);
      mapStore.set(next);
      return { ok: true, shownLayers: Object.keys(next.layers).length, visiblePoints: visibleFeatures(next).length };
    },
  });

  await context.registerTool({
    name: "count_projects",
    description:
      "Answer 'how many' questions about the projects. Does not change the user's map. " +
      "To display projects on the map, use show_layers.",
    inputSchema: querySchema,
    annotations: { readOnlyHint: true },
    // In a real app this would call the same backend service that your MCP server uses.
    execute: (input: ProjectQuery) => {
      const error = validate(input);
      if (error) return { ok: false, error };
      return { ok: true, count: visibleFeatures(toMapState(input)).length };
    },
  });

  await context.registerTool({
    name: "highlight_top_projects",
    description:
      "Find the projects with the most housing units (real estate only) and mark them on the user's map. " +
      "Also shows the matching layers. Replaces what is shown now.",
    inputSchema: {
      type: "object",
      properties: { ...querySchema.properties, count: { type: "integer", description: "How many to mark, 1 to 10. Default 3" } },
    },
    execute: (input: ProjectQuery & { count?: number }) => {
      const { count = 3 } = input;
      const error = validate(input) ?? (Number.isInteger(count) && count >= 1 && count <= 10 ? null : "count must be 1 to 10.");
      if (error) return { ok: false, error };
      const next = toMapState(input);
      const top = visibleFeatures(next).filter((f) => f.units !== null).sort((a, b) => b.units! - a.units!).slice(0, count);
      if (!top.length) return { ok: false, error: "No projects with housing units match. Try other filters." };
      mapStore.set({ ...next, highlighted: top.map((f) => f.id) });
      return { ok: true, highlighted: top.map(({ name, units, year }) => ({ name, units, year })) };
    },
  });

  await context.registerTool({
    name: "clear_map",
    description: "Remove all layers and filters from the user's map.",
    inputSchema: { type: "object", properties: {} },
    execute: () => {
      mapStore.clear();
      return { ok: true };
    },
  });
}
