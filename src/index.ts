import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ClientContainer, SitumClient } from "./client/situm.js";
import { loadApiKey } from "./config.js";
import { registerAnalyticsTools } from "./tools/analytics.js";
import { registerCartographyTools } from "./tools/cartography.js";
import { registerConfigurationTools } from "./tools/configuration.js";
import { registerImageTools } from "./tools/images.js";
import { registerRealtimeTools } from "./tools/realtime.js";
import { registerReportTools } from "./tools/reports.js";
import { registerUserTools } from "./tools/users.js";

async function buildContainer(): Promise<ClientContainer> {
  const apiKey = process.env.SITUM_API_KEY ?? (await loadApiKey());
  if (apiKey) {
    return new ClientContainer(new SitumClient({ apiKey }));
  }
  return new ClientContainer();
}

async function main(): Promise<void> {
  const container = await buildContainer();

  const server = new McpServer({
    name: "situm-mcp",
    version: "0.2.0",
  });

  registerConfigurationTools(server, container);
  registerCartographyTools(server, container);
  registerRealtimeTools(server, container);
  registerAnalyticsTools(server, container);
  registerUserTools(server, container);
  registerReportTools(server, container);
  registerImageTools(server, container);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error("Situm MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
