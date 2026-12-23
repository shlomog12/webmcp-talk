// Run while `npm run dev` is up: lists the page tools and calls them the way an extension would.
import { chromium } from "playwright";

const browser = await chromium.launch({
  channel: "chrome",
  args: process.env.NATIVE ? ["--enable-features=WebMCP,WebMCPTesting"] : [],
});
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
await page.goto(process.env.URL ?? "http://localhost:5173");
await page.waitForFunction(async () => (await document.modelContext?.getTools())?.length === 5, null, { timeout: 10000 });

const call = (name, input) =>
  page.evaluate(async ([name, input]) => {
    const tool = (await document.modelContext.getTools()).find((t) => t.name === name);
    try {
      return await document.modelContext.executeTool(tool, input);
    } catch (e) {
      // Some Chrome versions expect a JSON string
      return await document.modelContext.executeTool(tool, JSON.stringify(input));
    }
  }, [name, input]);

console.log("show_layers:", await call("show_layers", { topic: "real_estate", area: "center", fromYear: 2020, status: "approved" }));
await page.waitForTimeout(500);
console.log("UI says:", await page.locator("#points").textContent());
await page.screenshot({ path: "verify.png" });
console.log("bad input:", await call("show_layers", { topic: "x" }));
console.log("count_projects:", await call("count_projects", { topic: "real_estate", fromYear: 2020 }));
console.log("highlight_top_projects:", await call("highlight_top_projects", { topic: "real_estate", area: "center", fromYear: 2020 }));
console.log("clear_map:", await call("clear_map", {}));
await browser.close();
