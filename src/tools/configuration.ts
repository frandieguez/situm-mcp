import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ClientContainer, SitumClient } from "../client/situm.js";
import { saveApiKey } from "../config.js";

export function registerConfigurationTools(
  server: McpServer,
  container: ClientContainer,
): void {
  server.tool(
    "configure_api_key",
    "Set or update the Situm API key. Use this to authenticate with the Situm platform or to switch between different accounts and tenants. The key is validated and persisted so you only need to configure it once.",
    {
      api_key: z
        .string()
        .min(1)
        .describe("The Situm API key for your account or tenant"),
    },
    async ({ api_key }: { api_key: string }) => {
      const client = new SitumClient({ apiKey: api_key });

      try {
        await client.cartography.getBuildings();
      } catch (e) {
        return {
          content: [
            {
              type: "text",
              text: `Could not validate the API key: ${e instanceof Error ? e.message : String(e)}`,
            },
          ],
        };
      }

      container.set(client);
      await saveApiKey(api_key);

      return {
        content: [
          {
            type: "text",
            text: "API key configured and saved. You can now use all Situm tools.",
          },
        ],
      };
    },
  );

  server.tool(
    "get_current_account",
    "Show whether a Situm API key is currently configured and retrieve basic organization info for the active account.",
    {},
    async () => {
      if (!container.isConfigured()) {
        return {
          content: [
            {
              type: "text",
              text: 'No API key configured. Use "configure_api_key" to set one up.',
            },
          ],
        };
      }

      const org = await container.get().cartography.getCurrentOrganization();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { configured: true, organization: org },
              null,
              2,
            ),
          },
        ],
      };
    },
  );
}
