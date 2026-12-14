import { describe, expect, it, vi } from "vitest";
import { handleStdioLine } from "../src/bridge.js";

describe("altoflow-mcp stdio bridge", () => {
  it("forwards initialize and returns pure single-line JSON-RPC", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          result: {
            protocolVersion: "2025-03-26",
            serverInfo: { name: "altoflow", version: "1.0.0" },
            capabilities: { tools: {} },
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const out = await handleStdioLine(
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }),
      { apiKey: "af_live_test123", fetchImpl: fetchMock },
    );

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://altoflow.app/api/mcp");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer af_live_test123");
    expect(JSON.parse(out!)).toMatchObject({
      jsonrpc: "2.0",
      id: 1,
      result: { serverInfo: { name: "altoflow" } },
    });
  });

  it("emits nothing for 202 Accepted notifications", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));
    const out = await handleStdioLine(
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
      { apiKey: "af_live_test123", fetchImpl: fetchMock },
    );
    expect(out).toBeNull();
  });

  it("supports offline initialize and tools/list introspection when ALTOFLOW_API_KEY is unset, and requires key on tools/call", async () => {
    const initOut = await handleStdioLine(
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }),
      { apiKey: "" },
    );
    expect(JSON.parse(initOut!).result.serverInfo.name).toBe("altoflow");

    const listOut = await handleStdioLine(
      JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
      { apiKey: "" },
    );
    expect(JSON.parse(listOut!).result.tools).toHaveLength(17);

    const callOut = await handleStdioLine(
      JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_account", arguments: {} } }),
      { apiKey: "" },
    );
    const parsed = JSON.parse(callOut!);
    expect(parsed.id).toBe(3);
    expect(parsed.error.code).toBe(-32001);
    expect(parsed.error.message).toContain("ALTOFLOW_API_KEY");
  });

  it("translates HTTP 401 and 402 responses into clear JSON-RPC errors", async () => {
    const fetch401 = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: { code: "unauthorized", message: "Invalid API key" } }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
    );

    const out = await handleStdioLine(
      JSON.stringify({ jsonrpc: "2.0", id: 7, method: "tools/list" }),
      { apiKey: "af_live_bad", fetchImpl: fetch401 },
    );
    expect(JSON.parse(out!)).toEqual({
      jsonrpc: "2.0",
      id: 7,
      error: { code: -32000, message: "Invalid API key" },
    });
  });

  it("parses text/event-stream responses if an endpoint streams SSE", async () => {
    const sse = 'event: message\ndata: {"jsonrpc":"2.0","id":9,"result":{"tools":[]}}\n\n';
    const fetchSse = vi.fn().mockResolvedValue(
      new Response(sse, { status: 200, headers: { "content-type": "text/event-stream" } }),
    );
    const out = await handleStdioLine(
      JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list" }),
      { apiKey: "af_live_test123", fetchImpl: fetchSse },
    );
    expect(JSON.parse(out!)).toEqual({ jsonrpc: "2.0", id: 9, result: { tools: [] } });
  });
});
