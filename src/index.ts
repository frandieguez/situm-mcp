import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SitumClient } from "./client/situm.js";
import { registerCartographyTools } from "./tools/cartography.js";
import { registerRealtimeTools } from "./tools/realtime.js";
import { registerAnalyticsTools } from "./tools/analytics.js";

function getConfig(): { apiKey: string } {
  const apiKey = process.env.SITUM_API_KEY;
  if (!apiKey) {
    console.error("Error: SITUM_API_KEY environment variable is required.");
    process.exit(1);
  }
  return { apiKey };
}

async function main(): Promise<void> {
  const { apiKey } = getConfig();

  const client = new SitumClient({ apiKey });

  const server = new McpServer({
    name: "situm-mcp",
    version: "0.1.0",
  });

  registerCartographyTools(server, client);
  registerRealtimeTools(server, client);
  registerAnalyticsTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error("Situm MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
