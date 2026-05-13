import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { ClientContainer } from "../client/situm.js";

const ISODate = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, {
  message: "Must be an ISO 8601 datetime string, e.g. 2024-01-01T00:00:00.000Z",
});

export function registerReportTools(
  server: McpServer,
  container: ClientContainer,
): void {
  server.tool(
    "get_trajectory",
    "Get historical trajectory data for a user in a building. Returns position points with timestamps.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      from: ISODate.describe("Start datetime in ISO 8601 format"),
      to: ISODate.describe("End datetime in ISO 8601 format"),
      user_id: z
        .string()
        .optional()
        .describe("User UUID. If not provided, returns all users."),
    },
    async ({ building_id, from, to, user_id }) => {
      const data = await container.get().reports.getTrajectory({
        buildingId: building_id,
        fromDate: new Date(from),
        toDate: new Date(to),
        userId: user_id,
      });
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    },
  );
}
