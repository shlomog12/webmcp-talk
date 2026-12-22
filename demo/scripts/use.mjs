import { copyFileSync } from "node:fs";
const file = process.argv[2] === "solution" ? "solution/agentTools.ts" : "solution/before.ts";
copyFileSync(file, "src/agentTools.ts");
console.log(`src/agentTools.ts <- ${file}`);
