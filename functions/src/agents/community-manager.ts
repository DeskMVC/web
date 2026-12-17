/* eslint quotes: ["error", "double", {"allowTemplateLiterals": true}] */

import {getApps, initializeApp} from "firebase-admin/app";
import {FieldValue, getFirestore} from "firebase-admin/firestore";
import type {DocumentSnapshot} from "firebase-admin/firestore";
import {warn} from "firebase-functions/logger";
import {defineSecret} from "firebase-functions/params";
import {HttpsError, onCall} from "firebase-functions/v2/https";
import OpenAI from "openai";
import {communityContext} from "../context/community.js";

const openaiApiKey = defineSecret("OPENAI_API_KEY");
const contributionTypes = ["Feature request", "Bug report", "Idea"];
let openai: OpenAI | undefined;

/**
 * Validate and normalize the callable payload.
 * @param {unknown} data The request body.
 * @return {object} The validated contribution.
 */
function readContribution(data: unknown) {
  const {submissionId, type, title, details, page, tags} = (data ?? {}) as
    Record<string, unknown>;
  if (typeof submissionId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
      .test(submissionId)) {
    throw new HttpsError("invalid-argument", "Invalid submission ID.");
  }
  if (typeof type !== "string" || !contributionTypes.includes(type)) {
    throw new HttpsError("invalid-argument", "Choose a contribution type.");
  }
  if (typeof title !== "string" || !title.trim() || title.length > 100) {
    throw new HttpsError(
      "invalid-argument", "Enter a title between 1 and 100 characters."
    );
  }
  if (typeof details !== "string" || details.length > 8000) {
    throw new HttpsError(
      "invalid-argument", "Details must be 8,000 characters or fewer."
    );
  }
  if (typeof page !== "string" || page.length > 2048 ||
    !/^\/(?!\/)[^?#\\\s]*$/.test(page)) {
    throw new HttpsError("invalid-argument", "Invalid contribution page.");
  }
  if (tags !== undefined && (type !== "Feature request" ||
    !Array.isArray(tags) || tags.length !== 1 || tags[0] !== "plugin")) {
    throw new HttpsError("invalid-argument", "Invalid contribution tag.");
  }
  return {
    submissionId, type, title: title.trim(), details: details.trim(), page,
    ...(tags === undefined ? {} : {tags: ["plugin"]}),
  };
}

export const contribute = onCall<unknown>({
  secrets: [openaiApiKey],
  maxInstances: 5,
  timeoutSeconds: 25,
}, async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.firebase.sign_in_provider === "anonymous") {
    throw new HttpsError(
      "unauthenticated", "Sign in to submit a contribution."
    );
  }

  const {uid} = auth;
  const {submissionId, ...contribution} = readContribution(request.data);
  const db = getFirestore(getApps()[0] ?? initializeApp());
  const issue = db.collection("issues").doc(submissionId);

  /**
   * Return the acknowledgement for a retry of the same submission.
   * @param {DocumentSnapshot} snapshot The stored issue.
   * @return {object} The issue ID and acknowledgement.
   */
  function savedResult(snapshot: DocumentSnapshot) {
    if (snapshot.get("uid") !== uid ||
      snapshot.get("type") !== contribution.type ||
      snapshot.get("title") !== contribution.title ||
      snapshot.get("details") !== contribution.details ||
      snapshot.get("page") !== contribution.page ||
      snapshot.get("tags")?.[0] !== contribution.tags?.[0]) {
      throw new HttpsError("already-exists", "That submission ID is in use.");
    }
    return {id: issue.id, note: snapshot.get("note") as string};
  }

  try {
    const saved = await issue.get();
    if (saved.exists) return savedResult(saved);

    openai ??= new OpenAI({
      apiKey: openaiApiKey.value(),
      maxRetries: 0,
      timeout: 15000,
    });
    const response = await openai.responses.create({
      model: "gpt-6-luna",
      reasoning: {effort: "low"},
      max_output_tokens: 512,
      instructions: communityContext.reviewInstructions,
      input: JSON.stringify(contribution),
      store: false,
      text: {format: {
        type: "json_schema",
        name: "contribution_review",
        strict: true,
        schema: {
          type: "object",
          properties: {
            decision: {type: "string", enum: ["accept", "revise"]},
            note: {type: "string"},
          },
          required: ["decision", "note"],
          additionalProperties: false,
        },
      }},
    });

    if (response.status !== "completed" || !response.output_text) {
      throw new Error("Contribution review did not complete");
    }
    const review = JSON.parse(response.output_text) as
      {decision?: unknown; note?: unknown} | null;
    const note = typeof review?.note === "string" ? review.note.trim() : "";
    if (!note || note.length > 300 ||
      (review?.decision !== "accept" && review?.decision !== "revise")) {
      throw new Error("Contribution review was invalid");
    }
    if (review.decision === "revise") {
      throw new HttpsError("failed-precondition", note);
    }

    return await db.runTransaction(async (transaction) => {
      const existing = await transaction.get(issue);
      if (existing.exists) return savedResult(existing);
      transaction.create(issue, {
        ...contribution,
        uid,
        status: "new",
        note,
        createdAt: FieldValue.serverTimestamp(),
      });
      return {id: issue.id, note};
    });
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    warn("Community manager could not process a contribution", {
      status: error instanceof OpenAI.APIError ? error.status : undefined,
    });
    throw new HttpsError(
      "unavailable", "We couldn’t submit your contribution. Please try again."
    );
  }
});
