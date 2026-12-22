// Runs in the page (manifest: "world": "MAIN"), so it sees native WebMCP and the polyfill alike.
// Talks to the isolated content script with window.postMessage.
// NOTE: any script on the page can read and forge these messages. Never treat them as trusted,
// and never let them trigger privileged extension APIs.
(() => {
  const post = (msg) => window.postMessage({ source: "webmcp-page", ...msg }, location.origin);

  async function list() {
    const tools = (await document.modelContext?.getTools()) ?? [];
    return tools.map(({ name, description, inputSchema, annotations }) => ({
      name,
      description,
      inputSchema: typeof inputSchema === "string" ? JSON.parse(inputSchema) : inputSchema,
      annotations,
    }));
  }

  async function call(name, input) {
    const tool = (await document.modelContext.getTools()).find((t) => t.name === name);
    if (!tool) throw new Error(`Tool not available on this screen: ${name}`);
    // Current API takes an object; some older Chrome versions take a JSON string.
    // Check which one your target Chrome needs and do not blindly retry: the tool may have side effects.
    return document.modelContext.executeTool(tool, input);
  }

  window.addEventListener("message", async (e) => {
    if (e.source !== window || e.data?.source !== "webmcp-extension") return;
    const { id, type, name, input } = e.data;
    try {
      post({ id, result: type === "call" ? await call(name, input) : await list() });
    } catch (err) {
      post({ id, error: String(err?.message ?? err) });
    }
  });

  document.modelContext?.addEventListener?.("toolchange", () => post({ type: "toolchange" }));
})();
