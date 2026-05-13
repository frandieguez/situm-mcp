import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { ClientContainer } from "../client/situm.js";

const ISODate = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, {
  message: "Must be an ISO 8601 datetime string, e.g. 2024-01-01T00:00:00.000Z",
});

export function registerAnalyticsTools(
  server: McpServer,
  container: ClientContainer,
): void {
  server.tool(
    "get_visitor_count",
    "Get the number of unique visitors in a building for a given time range. Can be grouped by day or month.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      from: ISODate.describe(
        "Start datetime in ISO 8601 format, e.g. 2024-01-01T00:00:00.000Z",
      ),
      to: ISODate.describe(
        "End datetime in ISO 8601 format, e.g. 2024-01-31T23:59:59.000Z",
      ),
      group_by: z
        .enum(["daily", "monthly"])
        .default("daily")
        .describe("Time aggregation: 'daily' or 'monthly'"),
    },
    async ({ building_id, from, to, group_by }) => {
      const data = await container.get().getVisitorCount(
        building_id,
        from,
        to,
        group_by,
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.tool(
    "get_geofence_sessions",
    "Get historical records of devices that entered and exited geofences in a building during a time period.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      from: ISODate.describe("Start datetime in ISO 8601 format"),
      to: ISODate.describe("End datetime in ISO 8601 format"),
      geofence_id: z
        .number()
        .int()
        .positive()
        .optional()
        .describe("Filter results to a specific geofence"),
    },
    async ({ building_id, from, to, geofence_id }) => {
      const sessions = await container.get().getGeofenceSessions(
        building_id,
        from,
        to,
        geofence_id,
      );
      return {
        content: [{ type: "text", text: JSON.stringify(sessions, null, 2) }],
      };
    },
  );

  server.tool(
    "get_last_known_positions",
    "Get the last known position of every user or asset tracked in a building.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
    },
    async ({ building_id }: { building_id: number }) => {
      const positions = await container.get().getLastKnownPositions(building_id);
      return {
        content: [{ type: "text", text: JSON.stringify(positions, null, 2) }],
      };
    },
  );
}
