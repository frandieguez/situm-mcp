import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { SitumClient } from "../client/situm.js";

interface GeoJSONFeatureProp {
  time: Date;
  yaw: number;
  localCoordinates: [number, number];
  floorId: number;
  buildingId: number;
  levelHeight: number;
  accuracy: number;
}

interface GeoJSONFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: GeoJSONFeatureProp | null;
}

interface Device {
  id: string;
  organizationId: string;
  groupIds: string[];
  buildingIds: string[];
  createdAt: Date;
  updatedAt: Date;
  code: string;
}

interface GeoJSONFeatureCollection {
  type: "FeatureCollection";
  features: GeoJSONFeature[];
  devicesInfo: Device[];
}

interface RealtimePosition {
  userId: string;
  deviceId: string;
  buildingId: number;
  floorId: number;
  position: { lat: number; lng: number };
  accuracy: number;
  timestamp: string;
}

function safeToISODate(value: Date | string | undefined | null): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export function registerRealtimeTools(
  server: McpServer,
  client: SitumClient,
): void {
  server.tool(
    "get_realtime_positions",
    "Get the current real-time positions of all users or devices being tracked inside a building.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building to monitor"),
    },
    async ({ building_id }: { building_id: number }) => {
      const data = (await client.realtime.getPositions({
        buildingIds: [building_id],
      })) as unknown as GeoJSONFeatureCollection;

      const features = data.features ?? [];
      const positions: RealtimePosition[] = features.map((f) => {
        const props = f.properties;
        const coords = f.geometry?.coordinates ?? [0, 0];
        return {
          userId: props?.buildingId ? String(props.buildingId) : "",
          deviceId: data.devicesInfo?.[0]?.id ?? "",
          buildingId: props?.buildingId ?? building_id,
          floorId: props?.floorId ?? 0,
          position: { lat: coords[1], lng: coords[0] },
          accuracy: props?.accuracy ?? 0,
          timestamp: props?.time ? safeToISODate(props.time) : "",
        };
      });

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
      const data = (await client.realtime.getPositions({
        buildingIds: [building_id],
      })) as unknown as GeoJSONFeatureCollection;

      const features = data.features ?? [];
      const floorCounts = features.reduce<Record<number, number>>((acc, f) => {
        const floorId = f.properties?.floorId ?? 0;
        acc[floorId] = (acc[floorId] ?? 0) + 1;
        return acc;
      }, {});

      const summary = {
        buildingId: building_id,
        totalUsers: features.length,
        byFloor: Object.entries(floorCounts).map(([floorId, count]) => ({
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
