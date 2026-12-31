import { getSignedInClerkId } from "@/lib/auth";
import { UserFacingError } from "@/lib/errors";
import { generateContentHash } from "@/lib/utils";
import type { Session, User } from "@/types";

export interface OwnSession {
  user: User;
  session: Session;
}

/** The signed-in user's database row, or null. */
export async function getSignedInUser(): Promise<User | null> {
  const clerkId = await getSignedInClerkId();
  if (!clerkId) return null;
  const { getUserByClerkId } = await import("@/lib/db/queries");
  return getUserByClerkId(clerkId);
}

/** For pages: the session if the signed-in user owns it, otherwise null. */
export async function getOwnSession(sessionId: string): Promise<OwnSession | null> {
  const user = await getSignedInUser();
  if (!user) return null;
  const { getSession } = await import("@/lib/db/queries");
  const session = await getSession(sessionId);
  return session && session.user_id === user.id ? { user, session } : null;
}

/**
 * For API routes: the session, or an error to send back. "Not yours" and
 * "doesn't exist" give the same answer, so session IDs can't be probed.
 */
export async function requireOwnSession(sessionId: string): Promise<OwnSession> {
  if (!(await getSignedInClerkId())) {
    throw new UserFacingError("SIGN_IN_REQUIRED", "Sign in first.", 401);
  }
  const own = await getOwnSession(sessionId);
  if (!own) {
    throw new UserFacingError(
      "SESSION_NOT_FOUND",
      "This session doesn't exist any more, or it isn't yours.",
      404
    );
  }
  return own;
}

/**
 * Saved AI results are looked up by content hash and shared between users who
 * uploaded the same lecture. So the text must be the text of this session:
 * otherwise a request could read, or overwrite, results for another lecture.
 */
export function requireSessionText(session: Session, text: string): void {
  if (generateContentHash(text) !== session.content_hash) {
    throw new UserFacingError(
      "TEXT_MISMATCH",
      "This text doesn't match the uploaded lecture. Try uploading it again.",
      400
    );
  }
}
