---
name: make-site-agent-ready
description: Add WebMCP tools to a front-end web app so a browser agent or extension can operate its UI (filters, map layers, navigation, forms). Use when asked to make a site or app agent-ready, add WebMCP, or expose UI actions to an agent.
---

# Make a front-end agent-ready with WebMCP

Goal: what takes a user many clicks becomes one tool call that drives the same code the UI drives.
Scope: client-side actions and view state. Data questions already served by a backend MCP server stay there.

## 1. Inventory (read only)
Find the framework, the state management, the router, and every user action: filters, toggles, search,
selection, navigation, form submits. For each note the function that performs it, and whether it only
changes the view or writes data.

## 2. Propose tools, then stop for approval
Show a table: tool name, user intent it serves, inputs, function it calls, read-only or writes.
Rules:
- One tool per intent, not per button. `show_layers({topic, area, fromYear})`, not `click_checkbox`.
- Few tools per screen (aim for 3-7). Always include one that reads the current screen state and the valid ids.
- verb_noun names. Descriptions say what the user will see change, and what the Hebrew/domain terms mean.
- Enums and ids in schemas instead of free text.
- Never expose: passwords, payment, permission changes, deletion, or anything the signed-in user cannot do in the UI.
- Writes to the server need an explicit confirmation step in the app.
Do not write code before the user approves the table.

## 3. Implement
- Put registration in one module (`agentTools.ts`), loaded once at startup.
- Load `@w3c/webmcp-polyfill/auto` only when `!("modelContext" in document)` and `window.isSecureContext`.
- `await document.modelContext.registerTool(tool, { signal })`. For screen-specific tools, register on
  mount and abort the signal on unmount.
- `execute` calls the existing store actions or service functions. No DOM clicking, no duplicated logic.
- Validate every input inside `execute`; the schema is a hint, not a guarantee. Return
  `{ ok: false, error }` with what to do next.
- Return a short summary (counts, ids), never whole datasets.
- Mark read tools with `annotations: { readOnlyHint: true }`.
- Server-side authorization stays the only real authorization.
- Plain forms may use the declarative attributes (`toolname`, `tooldescription`) on browsers with native
  support; the polyfill does not implement them, so use `registerTool` if the polyfill is needed.

## 4. Verify
Run the app and check in a real browser, not by reading code:
1. `await document.modelContext.getTools()` lists the expected tools.
2. `executeTool(tool, {...})` changes the UI as described (take a screenshot).
3. A bad input returns a useful error and changes nothing.
4. The normal UI still works.
Report what was verified and what was not.

## 5. Reading layer (only for public sites)
If outside agents need to find and read the site, suggest separately: content in the server HTML,
a robots.txt that does not block them, sitemap.xml, real 404s, llms.txt linked from the pages.
None of this is needed for an extension agent already in the user's tab.

WebMCP is a draft and changes. Check the current docs if an API call fails:
https://developer.chrome.com/docs/ai/webmcp
