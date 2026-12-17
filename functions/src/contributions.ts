import {getApps, initializeApp} from "firebase-admin/app";
import {FieldValue, getFirestore} from "firebase-admin/firestore";
import type {DocumentSnapshot} from "firebase-admin/firestore";
import {onDocumentWritten} from "firebase-functions/v2/firestore";
import {HttpsError, onCall} from "firebase-functions/v2/https";

const publicStatuses = ["approved", "published"];
const issuesPath = "issues";
const communityPath = "communityContributions";

/**
 * Validate a contribution document ID without depending on its ID generator.
 * @param {unknown} id The supplied document ID.
 * @return {boolean} Whether the value is safe as a single path segment.
 */
function isContributionId(id: unknown): id is string {
  return typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

/**
 * Select the fields approved for public display.
 * @param {DocumentSnapshot} issue A published contribution.
 * @param {number} votes Its current vote count.
 * @return {object} The public contribution.
 */
function publicContribution(issue: DocumentSnapshot, votes: number) {
  const tags = issue.get("tags");
  const isPlugin = Array.isArray(tags) && tags.includes("plugin");
  return {
    type: issue.get("type") as string,
    title: issue.get("title") as string,
    details: (issue.get("details") as string | undefined) ?? "",
    createdAt: issue.get("createdAt"),
    votes,
    ...(isPlugin ? {tags: ["plugin"]} : {}),
  };
}

/**
 * Update public copies from current source documents, including on retries.
 * @param {string} id The issue document ID.
 * @return {Promise<void>} Completion of the projection transaction.
 */
export async function syncCommunityContribution(id: string): Promise<void> {
  const db = getFirestore(getApps()[0] ?? initializeApp());
  const issue = db.collection(issuesPath).doc(id);
  const publicIssue = db.collection(communityPath).doc(id);
  await db.runTransaction(async (transaction) => {
    const row = await transaction.get(issue);
    if (row.exists && publicStatuses.includes(row.get("status"))) {
      const votes = (row.get("votes") as number | undefined) ?? 0;
      transaction.set(publicIssue, publicContribution(row, votes));
    } else {
      transaction.delete(publicIssue);
    }
  });
}

export const publishCommunityContribution = onDocumentWritten(
  {document: `${issuesPath}/{issueId}`, retry: true},
  async (event) => syncCommunityContribution(event.params.issueId)
);

export const voteContribution = onCall<unknown>(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.firebase.sign_in_provider === "anonymous") {
    throw new HttpsError("unauthenticated", "Sign in to vote.");
  }
  const {uid} = auth;
  const {id, direction} = (request.data ?? {}) as Record<string, unknown>;
  if (!isContributionId(id)) {
    throw new HttpsError("invalid-argument", "Invalid contribution ID.");
  }
  if (direction !== 1 && direction !== -1 && direction !== 0 &&
      direction !== undefined) {
    throw new HttpsError("invalid-argument", "Choose upvote or downvote.");
  }

  const db = getFirestore(getApps()[0] ?? initializeApp());
  const issue = db.collection(issuesPath).doc(id);
  const publicIssue = db.collection(communityPath).doc(id);
  const vote = issue.collection("votes").doc(uid);
  return db.runTransaction(async (transaction) => {
    const row = await transaction.get(issue);
    if (!row.exists || !publicStatuses.includes(row.get("status"))) {
      throw new HttpsError("not-found", "This contribution is unavailable.");
    }
    if (row.get("uid") === uid) {
      throw new HttpsError(
        "permission-denied", "You cannot vote for your own contribution."
      );
    }
    const previous = await transaction.get(vote);
    const votes = (row.get("votes") as number | undefined) ?? 0;
    const previousDirection = !previous.exists ? 0 :
      previous.get("direction") === -1 ? -1 : 1;
    const nextDirection = direction === undefined ? previousDirection || 1 :
      direction;
    if (nextDirection === previousDirection) {
      return {votes, direction: nextDirection};
    }
    if (nextDirection === 0) {
      transaction.delete(vote);
    } else {
      transaction.set(vote, {
        direction: nextDirection,
        updatedAt: FieldValue.serverTimestamp(),
      }, {merge: true});
    }
    const score = votes + nextDirection - previousDirection;
    transaction.update(issue, {votes: score});
    transaction.set(publicIssue, publicContribution(row, score));
    return {votes: score, direction: nextDirection};
  });
});
