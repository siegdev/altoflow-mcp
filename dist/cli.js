#!/usr/bin/env node
import { createInterface } from "node:readline";
import { DEFAULT_MCP_URL, PACKAGE_VERSION, handleStdioLine } from "./bridge.js";
const args = process.argv.slice(2);
if (args.includes("--version") || args.includes("-v")) {
    process.stdout.write(`${PACKAGE_VERSION}\n`);
    process.exit(0);
}
if (args.includes("--help") || args.includes("-h")) {
    process.stderr.write([
        `altoflow-mcp v${PACKAGE_VERSION} — Official MCP stdio bridge for AltoFlow (https://altoflow.app)`,
        "",
        "Usage:",
        "  ALTOFLOW_API_KEY=af_live_... npx -y github:siegdev/altoflow-mcp",
        "",
        "Environment variables:",
        "  ALTOFLOW_API_KEY   Required. API key created in https://altoflow.app/app/settings/developers",
        `  ALTOFLOW_MCP_URL   Optional. Defaults to ${DEFAULT_MCP_URL}`,
        "",
        "Tip: Clients that support Streamable HTTP (Claude Code, Cursor, VS Code) can connect",
        `directly to ${DEFAULT_MCP_URL} with header 'Authorization: Bearer af_live_...'.`,
        "",
    ].join("\n"));
    process.exit(0);
}
const rl = createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
    terminal: false,
});
// Process incoming JSON-RPC lines sequentially in arrival order; keep stdout pure JSON-RPC.
let queue = Promise.resolve();
rl.on("line", (line) => {
    queue = queue
        .then(async () => {
        const response = await handleStdioLine(line);
        if (response !== null) {
            process.stdout.write(`${response}\n`);
        }
    })
        .catch((err) => {
        process.stderr.write(`[altoflow-mcp] fatal line error: ${err instanceof Error ? err.message : String(err)}\n`);
    });
});
rl.on("close", () => {
    void queue.then(() => process.exit(0));
});
