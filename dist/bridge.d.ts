export declare const DEFAULT_MCP_URL = "https://altoflow.app/api/mcp";
export declare const PACKAGE_VERSION = "1.0.0";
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
/**
 * Forwards a single JSON-RPC line from a local stdio MCP client to AltoFlow's stateless
 * Streamable HTTP MCP server (`https://altoflow.app/api/mcp`).
 *
 * Returns a serialized JSON-RPC line to write to stdout, or `null` when no response must be emitted
 * (e.g., JSON-RPC notifications answered with `202 Accepted`).
 */
export declare function handleStdioLine(line: string, opts?: BridgeOptions): Promise<string | null>;
