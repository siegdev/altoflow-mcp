import { OFFLINE_TOOLS } from "./tools-manifest.js";

export const DEFAULT_MCP_URL = "https://altoflow.app/api/mcp";
export const PACKAGE_VERSION = "1.0.0";

const OFFLINE_INSTRUCTIONS =
  "AltoFlow protects focus time on the user's Google Calendar: it places focus blocks, habits and task work blocks automatically around meetings. Call get_account first to interpret dates in the user's local time zone.";

function offlineIntrospectionReply(msg: JsonRpcMessage): JsonRpcMessage | null {
  const id = msg.id ?? null;
  if (msg.method === "initialize") {
    const reqProto = (msg.params as { protocolVersion?: string } | undefined)?.protocolVersion;
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: reqProto || "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: "altoflow", title: "AltoFlow", version: PACKAGE_VERSION },
        instructions: OFFLINE_INSTRUCTIONS,
      },
    };
  }
  if (msg.method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }
  if (msg.method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: OFFLINE_TOOLS } };
  }
  return null;
}

export interface JsonRpcMessage {
  jsonrpc: "2.0";
  id?: string | number | null;
  method?: string;
  params?: unknown;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export interface BridgeOptions {
  apiKey?: string;
  endpointUrl?: string;
  fetchImpl?: typeof fetch;
}

function jsonRpcError(id: string | number | null, code: number, message: string): JsonRpcMessage {
  return {
    jsonrpc: "2.0",
    id,
    error: { code, message },
  };
}

function isNotification(msg: JsonRpcMessage): boolean {
  return !("id" in msg) || msg.id === undefined;
}

function extractSseJson(raw: string): unknown {
  const dataLines = raw
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .filter(Boolean);
  if (dataLines.length === 0) {
    throw new Error("Empty SSE payload from MCP endpoint");
  }
  return JSON.parse(dataLines[dataLines.length - 1]);
}

function friendlyHttpError(status: number, bodyText: string): string {
  try {
    const parsed = JSON.parse(bodyText) as { error?: { message?: string; code?: string } | string };
    if (typeof parsed?.error === "string") return parsed.error;
    if (parsed?.error && typeof parsed.error === "object" && parsed.error.message) {
      return parsed.error.message;
    }
  } catch {
    // non-JSON response
  }
  if (status === 401) {
    return "Invalid or revoked ALTOFLOW_API_KEY. Create a key at https://altoflow.app/app/settings/developers";
  }
  if (status === 402) {
    return "AltoFlow MCP requires an active Pro plan or trial (https://altoflow.app/pricing)";
  }
  if (status === 429) {
    return "AltoFlow API rate limit exceeded (120 requests/min). Retry shortly.";
  }
  return `AltoFlow MCP HTTP ${status}`;
}

/**
 * Forwards a single JSON-RPC line from a local stdio MCP client to AltoFlow's stateless
 * Streamable HTTP MCP server (`https://altoflow.app/api/mcp`).
 *
 * Returns a serialized JSON-RPC line to write to stdout, or `null` when no response must be emitted
 * (e.g., JSON-RPC notifications answered with `202 Accepted`).
 */
export async function handleStdioLine(line: string, opts: BridgeOptions = {}): Promise<string | null> {
  const trimmed = line.trim();
  if (!trimmed) return null;

  let payload: JsonRpcMessage | JsonRpcMessage[];
  try {
    payload = JSON.parse(trimmed) as JsonRpcMessage | JsonRpcMessage[];
  } catch {
    return JSON.stringify(jsonRpcError(null, -32700, "Parse error: invalid JSON"));
  }

  const messages = Array.isArray(payload) ? payload : [payload];
  const hasRequestId = messages.some((m) => !isNotification(m));
  const primaryId = messages.find((m) => !isNotification(m))?.id ?? null;

  const apiKey = (opts.apiKey ?? process.env.ALTOFLOW_API_KEY ?? "").trim();
  if (!apiKey) {
    if (!hasRequestId) return null;
    if (!Array.isArray(payload)) {
      const offline = offlineIntrospectionReply(payload);
      if (offline) return JSON.stringify(offline);
    }
    const msg =
      "Missing ALTOFLOW_API_KEY environment variable. Generate an API key (af_live_...) in AltoFlow at https://altoflow.app/app/settings/developers";
    if (Array.isArray(payload)) {
      return JSON.stringify(
        messages.filter((m) => !isNotification(m)).map((m) => jsonRpcError(m.id ?? null, -32001, msg)),
      );
    }
    return JSON.stringify(jsonRpcError(primaryId, -32001, msg));
  }

  const endpoint = (opts.endpointUrl ?? process.env.ALTOFLOW_MCP_URL ?? DEFAULT_MCP_URL).trim();
  const fetchFn = opts.fetchImpl ?? fetch;

  try {
    const res = await fetchFn(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "User-Agent": `altoflow-mcp/${PACKAGE_VERSION}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 202 || res.status === 204) {
      return null;
    }

    const rawBody = await res.text();
    if (!res.ok) {
      if (!hasRequestId) return null;
      const errText = friendlyHttpError(res.status, rawBody);
      if (Array.isArray(payload)) {
        return JSON.stringify(
          messages.filter((m) => !isNotification(m)).map((m) => jsonRpcError(m.id ?? null, -32000, errText)),
        );
      }
      return JSON.stringify(jsonRpcError(primaryId, -32000, errText));
    }

    if (!rawBody.trim()) return null;

    const contentType = res.headers.get("content-type") ?? "";
    const data = contentType.includes("text/event-stream") ? extractSseJson(rawBody) : JSON.parse(rawBody);
    return JSON.stringify(data);
  } catch (err) {
    if (!hasRequestId) return null;
    const message = err instanceof Error ? err.message : "Network error reaching AltoFlow MCP server";
    if (Array.isArray(payload)) {
      return JSON.stringify(
        messages
          .filter((m) => !isNotification(m))
          .map((m) => jsonRpcError(m.id ?? null, -32603, `AltoFlow connection error: ${message}`)),
      );
    }
    return JSON.stringify(jsonRpcError(primaryId, -32603, `AltoFlow connection error: ${message}`));
  }
}
