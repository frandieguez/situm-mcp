import type { SitumClient } from "../client/situm.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerCartographyTools(
  server: McpServer,
  client: SitumClient,
): void {
  server.tool(
    "list_buildings",
    "List all buildings available in the Situm account. Returns id, name, address and location for each building.",
    {},
    async () => {
      const buildings = await client.listBuildings();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(buildings, null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "get_building",
    "Get detailed information about a specific building by its ID.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
    },
    async ({ building_id }: { building_id: number }) => {
      const building = await client.getBuilding(building_id);
      return {
        content: [{ type: "text", text: JSON.stringify(building, null, 2) }],
      };
    },
  );

  server.tool(
    "list_floors",
    "List all floors of a building. Each floor includes its index (0 = ground floor), name, scale and map URL.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
    },
    async ({ building_id }: { building_id: number }) => {
      const floors = await client.listFloors(building_id);
      return {
        content: [{ type: "text", text: JSON.stringify(floors, null, 2) }],
      };
    },
  );

  server.tool(
    "list_pois",
    "List Points of Interest (POIs) of a building. Can be filtered by floor or by type (INDOOR/OUTDOOR). Each POI includes name, category, position and custom fields.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      floor_id: z
        .number()
        .int()
        .positive()
        .optional()
        .describe("Filter POIs to a specific floor"),
      type: z
        .enum(["INDOOR", "OUTDOOR"])
        .optional()
        .describe("Filter by POI type"),
    },
    async ({
      building_id,
      floor_id,
      type,
    }: {
      building_id: number;
      floor_id?: number;
      type?: "INDOOR" | "OUTDOOR";
    }) => {
      const pois = await client.listPois(building_id, {
        floorId: floor_id,
        type,
      });
      return {
        content: [{ type: "text", text: JSON.stringify(pois, null, 2) }],
      };
    },
  );

  server.tool(
    "get_poi",
    "Get detailed information about a specific Point of Interest by its ID, including name, category, position, custom fields and associated media.",
    {
      poi_id: z.number().int().positive().describe("The numeric ID of the POI"),
    },
    async ({ poi_id }: { poi_id: number }) => {
      const poi = await client.getPoi(poi_id);
      return {
        content: [{ type: "text", text: JSON.stringify(poi, null, 2) }],
      };
    },
  );

  server.tool(
    "list_geofences",
    "List all geofences defined in a building. Each geofence includes its name, floor, polygon boundary points and custom fields.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
    },
    async ({ building_id }: { building_id: number }) => {
      const geofences = await client.listGeofences(building_id);
      return {
        content: [{ type: "text", text: JSON.stringify(geofences, null, 2) }],
      };
    },
  );
}
