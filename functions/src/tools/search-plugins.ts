import type {FunctionTool} from "openai/resources/responses/responses";

const maxResults = 8;

export const searchPluginsTool: FunctionTool = {
  type: "function",
  name: "search_plugins",
  description: "Search the DeskMVC plugin catalog and read its metadata.",
  strict: true,
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "A plugin name, package, category, library, or keyword.",
      },
    },
    required: ["query"],
    additionalProperties: false,
  },
};

type PluginEntry = {
  path: string;
  name: string;
  slug: string;
  packageName: string;
  description: string;
  category: string;
  status: string;
  tags: string[];
  libraries: string[];
};

/**
 * Search the published plugin data and rank names ahead of keyword matches.
 * @param {unknown} index The hosted catalog snapshot.
 * @param {string} args The tool call arguments.
 * @return {string} Search results or a tool error as JSON.
 */
export function searchPlugins(index: unknown, args: string): string {
  let input: {query?: unknown} | null;
  try {
    input = JSON.parse(args);
  } catch {
    return JSON.stringify({error: "Provide a plugin search query."});
  }
  const query = typeof input?.query === "string" ?
    input.query.trim().toLowerCase() : "";
  if (!query || query.length > 160) {
    return JSON.stringify({error: "Provide a short plugin search query."});
  }
  if (!Array.isArray(index)) {
    return JSON.stringify({error: "The plugin catalog is unavailable."});
  }

  const terms = query.split(/\s+/);
  const matches = (index as PluginEntry[]).flatMap((entry) => {
    const names = [entry.name, entry.slug, entry.packageName]
      .map((name) => name.toLowerCase());
    const searchable = [
      ...names, entry.description, entry.category, entry.status,
      ...entry.tags, ...entry.libraries,
    ].join(" ").toLowerCase();
    if (!terms.every((term) => searchable.includes(term))) return [];
    const score = names.includes(query) ? terms.length + 1 :
      terms.filter((term) => names.some((name) => name.includes(term))).length;
    return [{entry, score}];
  });
  matches.sort((left, right) => right.score - left.score ||
    Number(right.entry.status === "public") -
    Number(left.entry.status === "public") ||
    left.entry.name.localeCompare(right.entry.name, "en"));
  return JSON.stringify({
    totalMatches: matches.length,
    plugins: matches.slice(0, maxResults).map(({entry}) => entry),
  });
}
