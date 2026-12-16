/* eslint quotes: ["error", "double", {"allowTemplateLiterals": true}] */

import type {FunctionTool} from "openai/resources/responses/responses";
import {communityContext} from "../context/community.js";

const contributionTypes = ["Feature request", "Bug report", "Idea"] as const;
type ContributionType = typeof contributionTypes[number];
export type ContributionDraft = {
  type: ContributionType;
  title: string;
  body: string;
};

const tool: FunctionTool = {
  type: "function",
  name: "contribute",
  description: communityContext.toolDescription,
  strict: true,
  parameters: {
    type: "object",
    properties: {
      type: {
        type: "string",
        enum: [...contributionTypes],
        description: communityContext.typeDescription,
      },
      title: {type: "string", description: communityContext.titleDescription},
      body: {type: "string", description: communityContext.bodyDescription},
    },
    required: ["type", "title", "body"],
    additionalProperties: false,
  },
};

/**
 * Validate a model-generated draft against the contribution form limits.
 * @param {string} args The tool arguments.
 * @return {ContributionDraft|undefined} The draft, if valid.
 */
function readDraft(args: string): ContributionDraft | undefined {
  try {
    const value = JSON.parse(args) as Partial<ContributionDraft> | null;
    if (!value?.type || !contributionTypes.includes(value.type) ||
        typeof value.title !== "string" || typeof value.body !== "string") {
      return undefined;
    }
    const title = value.title.trim();
    const body = value.body.trim();
    if (title && title.length <= 100 && body && body.length <= 8000) {
      return {type: value.type, title, body};
    }
  } catch {
    // Malformed arguments produce a tool error instead of a draft.
  }
  return undefined;
}

export const contributeContext = {
  tool,
  readDraft,
};
