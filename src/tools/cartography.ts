import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { ClientContainer } from "../client/situm.js";
import {
  mapBuilding,
  mapFloor,
  mapGeofence,
  mapOrganization,
  mapPaths,
  mapPoi,
  mapPoiCategory,
} from "../mappers/index.js";

const CustomFieldSchema = z.object({
  key: z.string().describe("Custom field key"),
  value: z.string().describe("Custom field value"),
});

export function registerCartographyTools(
  server: McpServer,
  container: ClientContainer,
): void {
  server.tool(
    "list_buildings",
    "List all buildings available in the Situm account. Returns id, name, address and location for each building.",
    {},
    async () => {
      const items = await container.get().cartography.getBuildings();
      const buildings = items.map(mapBuilding);
      return {
        content: [{ type: "text", text: JSON.stringify(buildings, null, 2) }],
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
      const b = await container.get().cartography.getBuildingById(building_id);
      return {
        content: [
          { type: "text", text: JSON.stringify(mapBuilding(b), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "create_building",
    "Create a new building. Requires name, location (lat/lng) and dimensions (width/length).",
    {
      name: z.string().describe("Building name"),
      lat: z.number().describe("Latitude of the building center"),
      lng: z.number().describe("Longitude of the building center"),
      width: z.number().positive().describe("Building width in meters"),
      length: z.number().positive().describe("Building length in meters"),
      description: z
        .string()
        .optional()
        .describe("Building description or address"),
      info: z.string().optional().describe("Additional building info"),
      rotation: z
        .number()
        .optional()
        .default(0)
        .describe("Building rotation in radians"),
      custom_fields: z
        .array(CustomFieldSchema)
        .optional()
        .describe("Custom fields as key-value pairs"),
    },
    async ({
      name,
      lat,
      lng,
      width,
      length,
      description,
      info,
      rotation,
      custom_fields,
    }) => {
      const created = await container.get().cartography.createBuilding({
        name,
        location: { lat, lng },
        dimensions: { width, length },
        description,
        info,
        rotation,
        customFields: custom_fields,
      });
      return {
        content: [
          { type: "text", text: JSON.stringify(mapBuilding(created), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "update_building",
    "Update an existing building. Only provide fields you want to change.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      name: z.string().optional().describe("Building name"),
      lat: z.number().optional().describe("Latitude"),
      lng: z.number().optional().describe("Longitude"),
      width: z.number().positive().optional().describe("Width in meters"),
      length: z.number().positive().optional().describe("Length in meters"),
      description: z.string().optional().describe("Description"),
      info: z.string().optional().describe("Additional info"),
      rotation: z.number().optional().describe("Rotation in radians"),
      custom_fields: z
        .array(CustomFieldSchema)
        .optional()
        .describe("Custom fields"),
    },
    async ({
      building_id,
      name,
      lat,
      lng,
      width,
      length,
      description,
      info,
      rotation,
      custom_fields,
    }) => {
      const form: Record<string, unknown> = {};
      if (name) form.name = name;
      if (lat !== undefined && lng !== undefined) form.location = { lat, lng };
      if (width && length) form.dimensions = { width, length };
      if (description !== undefined) form.description = description;
      if (info !== undefined) form.info = info;
      if (rotation !== undefined) form.rotation = rotation;
      if (custom_fields) form.customFields = custom_fields;

      const updated = await container.get().cartography.patchBuilding(
        building_id,
        form as any,
      );
      return {
        content: [
          { type: "text", text: JSON.stringify(mapBuilding(updated), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "delete_building",
    "Delete a building by its ID. This action is irreversible.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
    },
    async ({ building_id }: { building_id: number }) => {
      await container.get().cartography.deleteBuilding(building_id);
      return {
        content: [
          {
            type: "text",
            text: `Building ${building_id} deleted successfully`,
          },
        ],
      };
    },
  );

  server.tool(
    "get_organization",
    "Get information about the current organization.",
    {},
    async () => {
      const org = await container.get().cartography.getCurrentOrganization();
      return {
        content: [
          { type: "text", text: JSON.stringify(mapOrganization(org), null, 2) },
        ],
      };
    },
  );

  // ── Floors ──────────────────────────────────────────────────────────────────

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
      const items = await container.get().cartography.getFloors({
        buildingId: building_id,
      });
      const floors = items.map(mapFloor);
      return {
        content: [{ type: "text", text: JSON.stringify(floors, null, 2) }],
      };
    },
  );

  server.tool(
    "get_floor",
    "Get detailed information about a specific floor by its ID.",
    {
      floor_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the floor"),
    },
    async ({ floor_id }: { floor_id: number }) => {
      const f = await container.get().cartography.getFloorById(floor_id);
      return {
        content: [{ type: "text", text: JSON.stringify(mapFloor(f), null, 2) }],
      };
    },
  );

  server.tool(
    "create_floor",
    "Create a new floor in a building. Requires building ID, level, and map ID.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      level: z.number().int().describe("Floor level number (0 = ground floor)"),
      map_id: z.string().describe("Map image ID (uploaded image ID)"),
      name: z.string().optional().describe("Floor name"),
      level_height: z
        .number()
        .positive()
        .optional()
        .describe("Height of the floor in meters"),
      custom_fields: z
        .array(CustomFieldSchema)
        .optional()
        .describe("Custom fields"),
    },
    async ({
      building_id,
      level,
      map_id,
      name,
      level_height,
      custom_fields,
    }) => {
      const created = await container.get().cartography.createFloor({
        buildingId: building_id,
        level,
        mapId: map_id,
        name,
        levelHeight: level_height,
        customFields: custom_fields,
      });
      return {
        content: [
          { type: "text", text: JSON.stringify(mapFloor(created), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "update_floor",
    "Update an existing floor. Only provide fields you want to change.",
    {
      floor_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the floor"),
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      level: z.number().int().optional().describe("Floor level"),
      map_id: z.string().optional().describe("Map image ID"),
      name: z.string().optional().describe("Floor name"),
      level_height: z
        .number()
        .positive()
        .optional()
        .describe("Height in meters"),
      custom_fields: z
        .array(CustomFieldSchema)
        .optional()
        .describe("Custom fields"),
    },
    async ({
      floor_id,
      building_id,
      level,
      map_id,
      name,
      level_height,
      custom_fields,
    }) => {
      const form: Record<string, unknown> = { buildingId: building_id };
      if (level !== undefined) form.level = level;
      if (map_id) form.mapId = map_id;
      if (name !== undefined) form.name = name;
      if (level_height !== undefined) form.levelHeight = level_height;
      if (custom_fields) form.customFields = custom_fields;

      const updated = await container.get().cartography.patchFloor(
        floor_id,
        form as any,
      );
      return {
        content: [
          { type: "text", text: JSON.stringify(mapFloor(updated), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "delete_floor",
    "Delete a floor by its ID. This action is irreversible.",
    {
      floor_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the floor"),
    },
    async ({ floor_id }: { floor_id: number }) => {
      await container.get().cartography.deleteFloor(floor_id);
      return {
        content: [
          { type: "text", text: `Floor ${floor_id} deleted successfully` },
        ],
      };
    },
  );

  // ── POIs ────────────────────────────────────────────────────────────────────

  server.tool(
    "list_pois",
    "List Points of Interest (POIs) of a building. Can be filtered by floor or by type (INDOOR/OUTDOOR).",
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
    async ({ building_id, floor_id, type }) => {
      const sdkType = type
        ? (type.toLowerCase() as "indoor" | "outdoor")
        : undefined;
      const items = await container.get().cartography.getPois({
        buildingId: building_id,
        ...(sdkType ? { type: sdkType } : {}),
      });
      const pois = items.map(mapPoi);
      if (floor_id !== undefined) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                pois.filter((p) => p.floorId === floor_id),
                null,
                2,
              ),
            },
          ],
        };
      }
      return {
        content: [{ type: "text", text: JSON.stringify(pois, null, 2) }],
      };
    },
  );

  server.tool(
    "get_poi",
    "Get detailed information about a specific POI by its ID.",
    {
      poi_id: z.number().int().positive().describe("The numeric ID of the POI"),
    },
    async ({ poi_id }: { poi_id: number }) => {
      const pois = await container.get().cartography.getPois();
      const poi = pois.find((p) => p.id === poi_id);
      if (!poi) {
        return {
          content: [{ type: "text", text: `POI with ID ${poi_id} not found` }],
          isError: true,
        };
      }
      return {
        content: [{ type: "text", text: JSON.stringify(mapPoi(poi), null, 2) }],
      };
    },
  );

  server.tool(
    "create_poi",
    "Create a new POI in a building. Requires building ID, floor ID, name, and position.",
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
        .describe("The numeric ID of the floor"),
      name: z.string().describe("POI name"),
      lat: z.number().describe("Latitude of the POI"),
      lng: z.number().describe("Longitude of the POI"),
      category_id: z.number().int().optional().describe("POI category ID"),
      info: z.string().optional().describe("POI description"),
      custom_fields: z
        .array(CustomFieldSchema)
        .optional()
        .describe("Custom fields"),
      icon: z.string().optional().describe("Icon image ID"),
      selected_icon: z.string().optional().describe("Selected icon image ID"),
    },
    async ({
      building_id,
      floor_id,
      name,
      lat,
      lng,
      category_id,
      info,
      custom_fields,
      icon,
      selected_icon,
    }) => {
      const created = await container.get().cartography.createPoi({
        buildingId: building_id,
        name,
        position: {
          floorId: floor_id,
          georeferences: { lat, lng },
        },
        categoryId: category_id,
        info: info ?? "",
        customFields: custom_fields,
        icon,
        selectedIcon: selected_icon,
      });
      return {
        content: [
          { type: "text", text: JSON.stringify(mapPoi(created), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "update_poi",
    "Update an existing POI. Only provide fields you want to change.",
    {
      poi_id: z.number().int().positive().describe("The numeric ID of the POI"),
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      name: z.string().optional().describe("POI name"),
      lat: z.number().optional().describe("Latitude"),
      lng: z.number().optional().describe("Longitude"),
      floor_id: z.number().int().optional().describe("Floor ID"),
      category_id: z.number().int().optional().describe("Category ID"),
      info: z.string().optional().describe("Description"),
      custom_fields: z
        .array(CustomFieldSchema)
        .optional()
        .describe("Custom fields"),
      icon: z.string().optional().describe("Icon image ID"),
      selected_icon: z.string().optional().describe("Selected icon image ID"),
    },
    async ({
      poi_id,
      building_id,
      name,
      lat,
      lng,
      floor_id,
      category_id,
      info,
      custom_fields,
      icon,
      selected_icon,
    }) => {
      const form: Record<string, unknown> = {};
      if (name) form.name = name;
      if (lat !== undefined && lng !== undefined) {
        form.position = {
          floorId: floor_id ?? 0,
          georeferences: { lat, lng },
        };
      } else if (floor_id !== undefined) {
        form.position = {
          floorId: floor_id,
          georeferences: { lat: 0, lng: 0 },
        };
      }
      if (category_id !== undefined) form.categoryId = category_id;
      if (info !== undefined) form.info = info;
      if (custom_fields) form.customFields = custom_fields;
      if (icon) form.icon = icon;
      if (selected_icon) form.selectedIcon = selected_icon;

      const updated = await container.get().cartography.patchPoi(poi_id, form as any);
      return {
        content: [
          { type: "text", text: JSON.stringify(mapPoi(updated), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "delete_poi",
    "Delete a POI by its ID. This action is irreversible.",
    {
      poi_id: z.number().int().positive().describe("The numeric ID of the POI"),
    },
    async ({ poi_id }: { poi_id: number }) => {
      await container.get().cartography.deletePoi(poi_id);
      return {
        content: [{ type: "text", text: `POI ${poi_id} deleted successfully` }],
      };
    },
  );

  server.tool(
    "create_pois_bulk",
    "Create multiple POIs in a single request. Provide an array of POI data.",
    {
      pois: z
        .array(
          z.object({
            building_id: z.number().int().positive(),
            floor_id: z.number().int().positive(),
            name: z.string(),
            lat: z.number(),
            lng: z.number(),
            category_id: z.number().int().optional(),
            info: z.string().optional(),
            custom_fields: z.array(CustomFieldSchema).optional(),
          }),
        )
        .describe("Array of POIs to create"),
    },
    async ({ pois }) => {
      const forms = pois.map(
        (p: {
          building_id: number;
          floor_id: number;
          name: string;
          lat: number;
          lng: number;
          category_id?: number;
          info?: string;
          custom_fields?: Array<{ key: string; value: string }>;
        }) => ({
          buildingId: p.building_id,
          name: p.name,
          position: {
            floorId: p.floor_id,
            georeferences: { lat: p.lat, lng: p.lng },
          },
          categoryId: p.category_id,
          info: p.info ?? "",
          customFields: p.custom_fields,
        }),
      );
      const created = await container.get().cartography.createPoisBulk(forms as any);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(created.map(mapPoi), null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "delete_pois_bulk",
    "Delete multiple POIs in a single request.",
    {
      poi_ids: z
        .array(z.number().int().positive())
        .describe("Array of POI IDs to delete"),
    },
    async ({ poi_ids }: { poi_ids: number[] }) => {
      await container.get().cartography.deletePoisBulk(poi_ids);
      return {
        content: [
          {
            type: "text",
            text: `${poi_ids.length} POIs deleted successfully`,
          },
        ],
      };
    },
  );

  // ── Geofences ───────────────────────────────────────────────────────────────

  server.tool(
    "list_geofences",
    "List all geofences defined in a building.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
    },
    async ({ building_id }: { building_id: number }) => {
      const page = await container.get().cartography.getGeofences({
        buildingIds: [building_id],
      });
      const geofences = (page.data ?? []).map(mapGeofence);
      return {
        content: [{ type: "text", text: JSON.stringify(geofences, null, 2) }],
      };
    },
  );

  server.tool(
    "create_geofence",
    "Create a new geofence. Requires building ID, floor ID, name, type (POLYGON), and polygon points.",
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
        .describe("The numeric ID of the floor"),
      name: z.string().describe("Geofence name"),
      polygon_points: z
        .array(
          z.object({
            lat: z.number().describe("Latitude"),
            lng: z.number().describe("Longitude"),
          }),
        )
        .min(3)
        .describe(
          "Array of polygon vertices (at least 3 points) as [lat, lng] pairs",
        ),
      info: z.string().optional().describe("Geofence description"),
      code: z.string().optional().describe("Geofence code"),
      custom_fields: z
        .array(CustomFieldSchema)
        .optional()
        .describe("Custom fields"),
    },
    async ({
      building_id,
      floor_id,
      name,
      polygon_points,
      info,
      code,
      custom_fields,
    }) => {
      const geometric: [number, number][] = polygon_points.map(
        (p: { lat: number; lng: number }) => [p.lng, p.lat],
      );

      const created = await container.get().cartography.createGeofence({
        buildingId: String(building_id),
        floorId: floor_id,
        name,
        type: "POLYGON",
        geometric,
        info: info ?? "",
        code,
        customFields: custom_fields,
      });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(mapGeofence(created), null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "update_geofence",
    "Update an existing geofence. Only provide fields you want to change.",
    {
      geofence_id: z.string().uuid().describe("The UUID of the geofence"),
      name: z.string().optional().describe("Geofence name"),
      info: z.string().optional().describe("Description"),
      code: z.string().optional().describe("Code"),
      polygon_points: z
        .array(
          z.object({
            lat: z.number(),
            lng: z.number(),
          }),
        )
        .min(3)
        .optional()
        .describe("New polygon vertices"),
      custom_fields: z
        .array(CustomFieldSchema)
        .optional()
        .describe("Custom fields"),
    },
    async ({
      geofence_id,
      name,
      info,
      code,
      polygon_points,
      custom_fields,
    }) => {
      const form: Record<string, unknown> = {};
      if (name) form.name = name;
      if (info !== undefined) form.info = info;
      if (code !== undefined) form.code = code;
      if (polygon_points) {
        form.geometric = polygon_points.map((p) => [p.lng, p.lat]);
      }
      if (custom_fields) form.customFields = custom_fields;

      const updated = await container.get().cartography.patchGeofence(
        geofence_id,
        form as any,
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(mapGeofence(updated), null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "delete_geofence",
    "Delete a geofence by its ID. This action is irreversible.",
    {
      geofence_id: z.string().uuid().describe("The UUID of the geofence"),
    },
    async ({ geofence_id }: { geofence_id: string }) => {
      await container.get().cartography.deleteGeofence(geofence_id);
      return {
        content: [
          {
            type: "text",
            text: `Geofence ${geofence_id} deleted successfully`,
          },
        ],
      };
    },
  );

  // ── POI Categories ──────────────────────────────────────────────────────────

  server.tool(
    "list_poi_categories",
    "List all available POI categories.",
    {},
    async () => {
      const items = await container.get().cartography.getPoiCategories();
      const categories = items.map(mapPoiCategory);
      return {
        content: [{ type: "text", text: JSON.stringify(categories, null, 2) }],
      };
    },
  );

  server.tool(
    "create_poi_category",
    "Create a new POI category.",
    {
      name_en: z.string().describe("English name"),
      name_es: z.string().optional().describe("Spanish name"),
      code: z.string().describe("Category code"),
      icon: z.string().optional().describe("Icon image ID"),
      selected_icon: z.string().optional().describe("Selected icon image ID"),
    },
    async ({ name_en, name_es, code, icon, selected_icon }) => {
      const created = await container.get().cartography.createPoiCategory({
        nameEn: name_en,
        nameEs: name_es,
        code,
        icon,
        selectedIcon: selected_icon,
      });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(mapPoiCategory(created), null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "update_poi_category",
    "Update an existing POI category.",
    {
      category_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the category"),
      name_en: z.string().optional().describe("English name"),
      name_es: z.string().optional().describe("Spanish name"),
      code: z.string().optional().describe("Code"),
      icon: z.string().optional().describe("Icon image ID"),
      selected_icon: z.string().optional().describe("Selected icon image ID"),
    },
    async ({ category_id, name_en, name_es, code, icon, selected_icon }) => {
      const form: Record<string, unknown> = {};
      if (name_en) form.nameEn = name_en;
      if (name_es !== undefined) form.nameEs = name_es;
      if (code) form.code = code;
      if (icon) form.icon = icon;
      if (selected_icon) form.selectedIcon = selected_icon;

      const updated = await container.get().cartography.patchPoiCategory(
        category_id,
        form as any,
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(mapPoiCategory(updated), null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "delete_poi_category",
    "Delete a POI category by its ID.",
    {
      category_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the category"),
    },
    async ({ category_id }: { category_id: number }) => {
      await container.get().cartography.deletePoiCategory(category_id);
      return {
        content: [
          {
            type: "text",
            text: `POI category ${category_id} deleted successfully`,
          },
        ],
      };
    },
  );

  // ── Paths ───────────────────────────────────────────────────────────────────

  server.tool(
    "get_paths",
    "Get navigation paths (nodes and links) for a building.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
    },
    async ({ building_id }: { building_id: number }) => {
      const items = await container.get().cartography.getPaths({
        buildingId: building_id,
      });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(items.map(mapPaths), null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "update_paths",
    "Update navigation paths for a building. Requires nodes and links arrays.",
    {
      building_id: z
        .number()
        .int()
        .positive()
        .describe("The numeric ID of the building"),
      nodes: z
        .array(
          z.object({
            id: z.number().int().positive(),
            floor_id: z.number().int().positive(),
            x: z.number(),
            y: z.number(),
          }),
        )
        .describe("Path nodes"),
      links: z
        .array(
          z.object({
            source: z.number().int().positive(),
            target: z.number().int().positive(),
            origin: z.enum(["both", "source", "target"]),
            tags: z.array(z.string()),
            accessible: z.boolean(),
          }),
        )
        .describe("Path links"),
    },
    async ({ building_id, nodes, links }) => {
      const paths = {
        nodes: nodes.map((n) => ({
          id: n.id,
          floorId: n.floor_id,
          x: n.x,
          y: n.y,
        })),
        links: links.map((l) => ({
          source: l.source,
          target: l.target,
          origin: l.origin,
          tags: l.tags,
          accessible: l.accessible,
        })),
      };
      const updated = await container.get().cartography.patchPath(building_id, paths);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(mapPaths(updated), null, 2),
          },
        ],
      };
    },
  );
}
