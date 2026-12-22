import { createRoot } from "react-dom/client";
import { App } from "./App";
import { registerAgentTools } from "./agentTools";
import "./styles.css";

createRoot(document.getElementById("root")!).render(<App />);
registerAgentTools().catch((e) => console.error("WebMCP registration failed", e));
