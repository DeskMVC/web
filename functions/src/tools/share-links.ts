import type {FunctionTool} from "openai/resources/responses/responses";
import type {SitePage} from "../context/site.js";

const maxLinks = 4;
const maxLabelLength = 80;

export type ChatLink = {path: string; label: string};

export const shareLinksTool: FunctionTool = {
  type: "function",
  name: "share_links",
  description: "Attach relevant DeskMVC pages below the reply.",
  strict: true,
  parameters: {
    type: "object",
    properties: {
      links: {
        type: "array",
        description: "Up to four pages, most relevant first.",
        items: {
          type: "object",
          properties: {
            path: {type: "string", description: "Exact DeskMVC sitemap path."},
            label: {type: "string", description: "Short, plain-text label."},
          },
          required: ["path", "label"],
          additionalProperties: false,
        },
      },
    },
    required: ["links"],
    additionalProperties: false,
  },
};

/**
 * Select valid, unique links from the published sitemap.
 * @param {SitePage[]} sitemap The available pages.
 * @param {string} args The tool call arguments.
 * @return {ChatLink[]} The links to attach to the reply.
 */
export function readSharedLinks(sitemap: SitePage[], args: string): ChatLink[] {
  let input: {links?: unknown} | null;
  try {
    input = JSON.parse(args);
  } catch {
    return [];
  }
  if (!Array.isArray(input?.links)) return [];

  const paths = new Set(sitemap.map((page) => page.path));
  const links: ChatLink[] = [];
  for (const link of input.links) {
    const {path, label} = link ?? {};
    const text = typeof label === "string" ? label.trim() : "";
    if (typeof path !== "string" || !text || text.length > maxLabelLength ||
      !paths.delete(path)) continue;
    links.push({path, label: text});
    if (links.length === maxLinks) break;
  }
  return links;
}
