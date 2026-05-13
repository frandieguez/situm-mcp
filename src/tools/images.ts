import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { ClientContainer } from "../client/situm.js";

export function registerImageTools(
  server: McpServer,
  container: ClientContainer,
): void {
  server.tool(
    "upload_image",
    "Upload an image to Situm. Returns an image ID that can be used for POI icons, floor maps, etc. Accepts a base64-encoded image or a URL to download from.",
    {
      base64: z
        .string()
        .optional()
        .describe(
          "Base64-encoded image data (e.g. data:image/png;base64,AAAA...)",
        ),
      url: z
        .string()
        .url()
        .optional()
        .describe("URL to download the image from"),
      filename: z
        .string()
        .optional()
        .describe('Filename for the image (e.g. "icon.png")'),
      rtf: z
        .boolean()
        .optional()
        .default(false)
        .describe("Whether the image is for RTF (rich text format)"),
    },
    async ({ base64, url, filename, rtf }) => {
      let imageBuffer: Buffer;
      let contentType = "image/png";

      if (base64) {
        const matches = base64.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
        if (matches) {
          contentType = matches[1];
          imageBuffer = Buffer.from(matches[2], "base64");
        } else {
          imageBuffer = Buffer.from(base64, "base64");
        }
      } else if (url) {
        const response = await fetch(url);
        if (!response.ok) {
          return {
            content: [
              {
                type: "text",
                text: `Failed to download image from URL: ${response.status}`,
              },
            ],
            isError: true,
          };
        }
        contentType = response.headers.get("content-type") ?? "image/png";
        imageBuffer = Buffer.from(await response.arrayBuffer());
      } else {
        return {
          content: [
            {
              type: "text",
              text: "Either base64 or url must be provided",
            },
          ],
          isError: true,
        };
      }

      const blob = new Blob([imageBuffer as unknown as ArrayBuffer], {
        type: contentType,
      });
      const result = await container.get().images.uploadImage(blob, {
        filename,
        rtf,
      });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    },
  );
}
