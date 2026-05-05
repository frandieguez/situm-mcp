import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SitumClient } from "../client/situm.js";

export function registerRealtimeTools(
  server: McpServer,
  client: SitumClient,
): void {
  server.tool(
    "get_realtime_positions",
    "Get the current real-time positions of all users or devices being tracked inside a building. Returns position, floor, accuracy and timestamp for each device.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building to monitor"),
    },
    async ({ building_id }: { building_id: number }) => {
      const positions = await client.getRealtimePositions(building_id);
      return {
        content: [{ type: "text", text: JSON.stringify(positions, null, 2) }],
      };
    },
  );

  server.tool(
    "get_building_occupancy",
    "Get a summary of current building occupancy: total number of users per floor right now.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
    },
    async ({ building_id }: { building_id: number }) => {
      const positions = await client.getRealtimePositions(building_id);

      const byFloor = positions.reduce<Record<number, number>>((acc, p) => {
        acc[p.floorId] = (acc[p.floorId] ?? 0) + 1;
        return acc;
      }, {});

      const summary = {
        buildingId: building_id,
        totalUsers: positions.length,
        byFloor: Object.entries(byFloor).map(([floorId, count]) => ({
          floorId: Number(floorId),
          count,
        })),
      };

      return {
        content: [{ type: "text", text: JSON.stringify(summary, null, 2) }],
      };
    },
  );
}
