/* eslint quotes: ["error", "double", {"allowTemplateLiterals": true}] */

import type {FunctionTool} from "openai/resources/responses/responses";
import type {SitePage} from "../context/site.js";
import {siteContext} from "../context/site.js";

const description =
  `Read a DeskMVC page from the sitemap. Use the returned next_offset to
read more of a long page when needed.`;
const pathDescription = `The exact path listed in the DeskMVC sitemap.`;
const offsetDescription = `Character offset. Use 0 for the first excerpt.`;
const invalid = `Provide a sitemap path and a nonnegative integer offset.`;
const notFound = `This path is not in the DeskMVC sitemap.`;
const invalidOffset = `The offset is past the end of the page.`;

export const loadSitePageTool: FunctionTool = {
  type: "function",
  name: "load_site_page",
  description,
  strict: true,
  parameters: {
    type: "object",
    properties: {
      path: {type: "string", description: pathDescription},
      offset: {type: "integer", description: offsetDescription},
    },
    required: ["path", "offset"],
    additionalProperties: false,
  },
};

/**
 * Read an excerpt from an indexed page.
 * @param {SitePage[]} sitemap Available pages.
 * @param {string} args The tool call arguments.
 * @return {Promise<string>} The page excerpt or a tool error as JSON.
 */
export async function loadSitePage(
  sitemap: SitePage[],
  args: string,
): Promise<string> {
  let input: {path?: unknown; offset?: unknown} | null;
  try {
    input = JSON.parse(args);
  } catch {
    return JSON.stringify({error: invalid});
  }
  const {path, offset} = input ?? {};
  if (typeof path !== "string" || typeof offset !== "number" ||
      !Number.isSafeInteger(offset) || offset < 0) {
    return JSON.stringify({error: invalid});
  }
  const page = sitemap.find((entry) => entry.path === path);
  if (!page) return JSON.stringify({error: notFound});

  try {
    const snapshot = await siteContext.readPage(page.file) as
      {path?: unknown; content?: unknown} | null;
    if (snapshot?.path !== path || typeof snapshot.content !== "string") {
      return JSON.stringify({error: siteContext.unavailable});
    }
    const {content} = snapshot;
    if (offset >= content.length) return JSON.stringify({error: invalidOffset});
    const end = offset + 14000;
    return JSON.stringify({
      url: siteContext.origin + path,
      title: page.title,
      content: content.slice(offset, end),
      next_offset: end < content.length ? end : null,
    });
  } catch {
    return JSON.stringify({error: siteContext.unavailable});
  }
}
