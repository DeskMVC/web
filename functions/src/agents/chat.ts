import {getApps, initializeApp} from "firebase-admin/app";
import {FieldValue, getFirestore} from "firebase-admin/firestore";
import type {DocumentReference} from "firebase-admin/firestore";
import {warn} from "firebase-functions/logger";
import {defineSecret} from "firebase-functions/params";
import {HttpsError, onCall} from "firebase-functions/v2/https";
import OpenAI from "openai";
import {toResponseInputItems} from "openai/lib/responses/ResponseInputItems";
import {chatContext} from "../context/chat.js";
import {communityContext} from "../context/community.js";
import {siteContext} from "../context/site.js";
import {contributeContext} from "../tools/contribute.js";
import type {ContributionDraft} from "../tools/contribute.js";
import {loadSitePage, loadSitePageTool} from "../tools/load-site-page.js";
import {searchPlugins, searchPluginsTool} from "../tools/search-plugins.js";
import {readSharedLinks, shareLinksTool} from "../tools/share-links.js";
import type {ChatLink} from "../tools/share-links.js";

const openaiApiKey = defineSecret("OPENAI_API_KEY");
const maxGuestTurns = 5;
const maxHistoryMessages = 20;
const maxMessageLength = 2000;
const maxPageLoads = 3;
let openai: OpenAI | undefined;

type ChatMessage = {role: "user" | "assistant"; content: string};

/**
 * Validate and normalize a client-provided message.
 * @param {unknown} data The callable request body.
 * @return {string} The trimmed user message.
 */
function readMessage(data: unknown): string {
  const message = (data as {message?: unknown} | null)?.message;
  if (typeof message !== "string" || message.length > maxMessageLength ||
    !message.trim()) {
    throw new HttpsError(
      "invalid-argument", chatContext.invalidMessage(maxMessageLength)
    );
  }
  return message.trim();
}

export const chat = onCall<unknown>({
  secrets: [openaiApiKey],
  maxInstances: 10,
  timeoutSeconds: 45,
}, async (request) => {
  const auth = request.auth;
  if (!auth) {
    throw new HttpsError("unauthenticated", chatContext.signInRequired);
  }
  const {uid, token} = auth;
  const content = readMessage(request.data);
  const clientMessageId = (request.data as {clientMessageId?: unknown})
    .clientMessageId;
  const db = getFirestore(getApps()[0] ?? initializeApp());
  const messages = db.collection("messages");
  const historyQuery = messages.where("uid", "==", uid)
    .orderBy("createdAt", "desc").limit(maxHistoryMessages * 2);
  const conversation: ChatMessage[] = [];
  let history = await historyQuery.get();
  for (;;) {
    const remaining = maxHistoryMessages - conversation.length;
    conversation.push(...history.docs
      .filter((doc) => doc.get("kind") !== "progress")
      .slice(0, remaining).map((doc) => ({
        role: doc.get("role"),
        content: doc.get("content"),
      })));
    const last = history.docs[history.docs.length - 1];
    if (conversation.length === maxHistoryMessages ||
        history.size < maxHistoryMessages * 2 || !last) break;
    history = await historyQuery.startAfter(last).get();
  }
  conversation.reverse();
  conversation.push({role: "user", content});
  const question = {
    uid, role: "user", content, createdAt: FieldValue.serverTimestamp(),
    ...(typeof clientMessageId === "string" &&
      /^[0-9a-f-]{36}$/.test(clientMessageId) ? {clientMessageId} : {}),
  };
  const isGuest = token.firebase.sign_in_provider === "anonymous" &&
    !token.firebase.identities?.["google.com"]?.length;
  if (isGuest) {
    const counter = db.collection("chatGuestTurns").doc(uid);
    const savedQuestion = messages.doc();
    await db.runTransaction(async (transaction) => {
      const saved = await transaction.get(counter);
      const turns = saved.exists ? saved.get("turns") as number :
        (await transaction.get(messages.where("uid", "==", uid)
          .where("role", "==", "user").limit(maxGuestTurns))).size;
      if (turns >= maxGuestTurns) {
        throw new HttpsError(
          "resource-exhausted", chatContext.guestLimitReached,
          {code: "guest-turn-limit"}
        );
      }
      transaction.set(counter, {turns: turns + 1});
      transaction.create(savedQuestion, question);
    });
  } else {
    await messages.add(question);
  }
  let progress: DocumentReference | undefined;
  try {
    let response: OpenAI.Responses.Response;
    let contributionDraft: ContributionDraft | undefined;
    let links: ChatLink[] = [];
    const usage = {inputTokens: 0, outputTokens: 0, totalTokens: 0};
    let completeUsage = true;
    try {
      openai ??= new OpenAI({
        apiKey: openaiApiKey.value(),
        maxRetries: 0,
        timeout: 35000,
      });
      const signal = AbortSignal.timeout(37000);
      const sitemap = await siteContext.loadSitemap();
      const instructions = [
        chatContext.instructions,
        siteContext.instructions,
        communityContext.chatInstructions,
        siteContext.formatSitemap(sitemap),
      ].join("\n\n");
      const input: OpenAI.Responses.ResponseInput = [...conversation];
      let remainingLoads = sitemap.length ? maxPageLoads : 0;
      let remainingPluginSearches = 2;
      let pluginIndex: Promise<unknown> | undefined;
      let canDraft = true;
      let canShareLinks = sitemap.length > 0;
      for (;;) {
        response = await openai.responses.create({
          model: "gpt-6-luna",
          reasoning: {effort: "medium"},
          max_output_tokens: 2048,
          instructions,
          input,
          tools: [
            ...(remainingLoads ? [loadSitePageTool] : []),
            ...(remainingPluginSearches ? [searchPluginsTool] : []),
            ...(canDraft ? [contributeContext.tool] : []),
            ...(canShareLinks ? [shareLinksTool] : []),
          ],
          parallel_tool_calls: false,
          include: ["reasoning.encrypted_content"],
          store: false,
        }, {signal});
        if (response.usage) {
          usage.inputTokens += response.usage.input_tokens;
          usage.outputTokens += response.usage.output_tokens;
          usage.totalTokens += response.usage.total_tokens;
        } else {
          completeUsage = false;
        }
        const calls = response.output.filter((item) =>
          item.type === "function_call");
        if (response.status !== "completed" || calls.length === 0) break;
        input.push(...toResponseInputItems(response.output));
        for (const call of calls) {
          let output: string;
          if (call.name === loadSitePageTool.name && remainingLoads > 0) {
            if (!progress) {
              progress = messages.doc();
              await progress.create({
                uid, role: "assistant", kind: "progress",
                content: chatContext.readingPages,
                createdAt: FieldValue.serverTimestamp(),
              });
            }
            remainingLoads--;
            output = await loadSitePage(sitemap, call.arguments);
          } else if (call.name === searchPluginsTool.name &&
            remainingPluginSearches > 0) {
            remainingPluginSearches--;
            pluginIndex ??= siteContext.readPluginIndex().catch(() => null);
            output = searchPlugins(await pluginIndex, call.arguments);
          } else if (call.name === contributeContext.tool.name && canDraft) {
            canDraft = false;
            contributionDraft = contributeContext.readDraft(call.arguments);
            output = contributionDraft ? communityContext.draftReady :
              communityContext.invalidDraft;
          } else if (call.name === shareLinksTool.name && canShareLinks) {
            canShareLinks = false;
            links = readSharedLinks(sitemap, call.arguments);
            output = JSON.stringify({links});
          } else {
            throw new Error("Unavailable chat tool");
          }
          input.push({
            type: "function_call_output",
            call_id: call.call_id,
            output,
          });
        }
      }
    } catch (error) {
      warn("OpenAI chat request failed", {
        status: error instanceof OpenAI.APIError ? error.status : undefined,
      });
      throw new HttpsError(
        "unavailable", chatContext.temporarilyUnavailable
      );
    }

    const truncated =
      response.incomplete_details?.reason === "max_output_tokens";
    if (truncated && !response.output_text) {
      throw new HttpsError(
        "resource-exhausted", chatContext.replyLimit
      );
    }
    if (response.status === "failed" || response.status === "cancelled") {
      throw new HttpsError("unavailable", chatContext.replyUnavailable);
    }
    const refusal = response.output.flatMap((item) =>
      item.type === "message" ? item.content : []
    ).find((part) => part.type === "refusal");
    const reply = response.output_text || refusal?.refusal;
    if (!reply) {
      throw new HttpsError("unavailable", chatContext.replyUnavailable);
    }

    const answer = {
      uid, role: "assistant", content: reply, truncated,
      ...(completeUsage ? {usage} : {}),
      ...(contributionDraft && !refusal ? {contributionDraft} : {}),
      ...(links.length && !refusal ? {links} : {}),
      createdAt: FieldValue.serverTimestamp(),
    };
    if (progress) {
      await progress.update({...answer, kind: FieldValue.delete()});
      progress = undefined;
    } else {
      await messages.add(answer);
    }
    return {reply, truncated};
  } finally {
    if (progress) {
      await progress.delete().catch(() => warn("Chat progress cleanup failed"));
    }
  }
});
