import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { ClientContainer } from "../client/situm.js";
import { mapApiKey, mapUser } from "../mappers/index.js";

export function registerUserTools(
  server: McpServer,
  container: ClientContainer,
): void {
  server.tool(
    "list_users",
    "List all users in the organization with pagination support.",
    {
      page: z.number().int().min(0).optional().describe("Page number"),
      size: z.number().int().min(1).max(100).optional().describe("Page size"),
      full_name: z.string().optional().describe("Filter by full name"),
      building_ids: z
        .array(z.number().int().positive())
        .optional()
        .describe("Filter by building IDs"),
      group_ids: z.array(z.string()).optional().describe("Filter by group IDs"),
    },
    async ({ page, size, full_name, building_ids, group_ids }) => {
      const result = await container.get().user.getUsers({
        page,
        size,
        fullName: full_name,
        buildingIds: building_ids,
        groupIds: group_ids,
      });
      const users = result.data.map(mapUser);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                users,
                pagination: {
                  page: result.metadata.number,
                  size: result.metadata.size,
                  totalElements: result.metadata.totalElements,
                  totalPages: result.metadata.totalPages,
                  first: result.metadata.first,
                  last: result.metadata.last,
                },
              },
              null,
              2,
            ),
          },
        ],
      };
    },
  );

  server.tool(
    "get_user",
    "Get detailed information about a specific user by ID.",
    {
      user_id: z.string().uuid().describe("The UUID of the user"),
    },
    async ({ user_id }: { user_id: string }) => {
      const u = await container.get().user.getUserById(user_id);
      return {
        content: [{ type: "text", text: JSON.stringify(mapUser(u), null, 2) }],
      };
    },
  );

  server.tool(
    "create_user",
    "Create a new user in the organization.",
    {
      email: z.string().email().describe("User email"),
      password: z.string().optional().describe("User password"),
      full_name: z.string().describe("Full name"),
      role: z
        .enum([
          "ADMIN_ORG",
          "ZONE_MANAGER",
          "COLLECTIVE_MANAGER",
          "STAFF",
          "USER",
        ])
        .default("USER")
        .describe("User role"),
      locale: z
        .string()
        .optional()
        .default("es")
        .describe("Locale (e.g. es, en)"),
      code: z.string().optional().describe("User code"),
      info: z.string().optional().describe("Additional info"),
      icon_colour: z.string().optional().describe("Icon color hex"),
      group_ids: z.array(z.string()).optional().describe("Group IDs"),
      building_ids: z
        .array(z.number().int().positive())
        .optional()
        .describe("Building IDs to assign"),
      verified_by_admin: z
        .boolean()
        .optional()
        .default(true)
        .describe("Whether the user is verified by admin"),
    },
    async ({
      email,
      password,
      full_name,
      role,
      locale,
      code,
      info,
      icon_colour,
      group_ids,
      building_ids,
      verified_by_admin,
    }) => {
      const created = await container.get().user.createUser({
        email,
        password,
        fullName: full_name,
        role,
        locale,
        code,
        info: info ?? "",
        iconColour: icon_colour,
        groupIds: group_ids,
        buildingIds: building_ids,
        verifiedByAdmin: verified_by_admin,
      });
      return {
        content: [
          { type: "text", text: JSON.stringify(mapUser(created), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "update_user",
    "Update an existing user. Only provide fields you want to change.",
    {
      user_id: z.string().uuid().describe("The UUID of the user"),
      email: z.string().email().optional().describe("Email"),
      full_name: z.string().optional().describe("Full name"),
      role: z
        .enum([
          "ADMIN_ORG",
          "ZONE_MANAGER",
          "COLLECTIVE_MANAGER",
          "STAFF",
          "USER",
        ])
        .optional()
        .describe("Role"),
      locale: z.string().optional().describe("Locale"),
      code: z.string().optional().describe("Code"),
      info: z.string().optional().describe("Info"),
      icon_colour: z.string().optional().describe("Icon color"),
      group_ids: z.array(z.string()).optional().describe("Group IDs"),
      building_ids: z
        .array(z.number().int().positive())
        .optional()
        .describe("Building IDs"),
    },
    async ({
      user_id,
      email,
      full_name,
      role,
      locale,
      code,
      info,
      icon_colour,
      group_ids,
      building_ids,
    }) => {
      const existing = await container.get().user.getUserById(user_id);
      const form: Record<string, unknown> = {
        email: email ?? existing.email,
        fullName: full_name ?? existing.fullName,
        role: role ?? existing.role,
        locale: locale ?? existing.locale,
        code: code ?? existing.code,
        info: info ?? existing.info,
        iconColour: icon_colour ?? existing.iconColour,
        groupIds: group_ids ?? existing.groupIds,
        buildingIds: building_ids ?? existing.buildingIds,
      };

      const updated = await container.get().user.patchUser(user_id, form as any);
      return {
        content: [
          { type: "text", text: JSON.stringify(mapUser(updated), null, 2) },
        ],
      };
    },
  );

  server.tool(
    "delete_user",
    "Delete a user by ID. This action is irreversible.",
    {
      user_id: z.string().uuid().describe("The UUID of the user"),
    },
    async ({ user_id }: { user_id: string }) => {
      await container.get().user.deleteUser(user_id);
      return {
        content: [
          { type: "text", text: `User ${user_id} deleted successfully` },
        ],
      };
    },
  );

  server.tool(
    "get_api_keys",
    "Get the list of positioning API keys for the current user.",
    {},
    async () => {
      const keys = await container.get().user.getPositioningApikeys();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(keys.map(mapApiKey), null, 2),
          },
        ],
      };
    },
  );
}
