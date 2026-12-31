import { getSignedInClerkId, getSignedInEmail } from "@/lib/auth";
import { UserFacingError } from "@/lib/errors";
import type { User } from "@/types";

/**
 * The database user who is uploading. Throws if nobody is signed in.
 * Call this before reading the file, so strangers can't run up AI costs.
 */
export async function requireUploader(): Promise<User> {
  const clerkId = await getSignedInClerkId();
  if (!clerkId) {
    throw new UserFacingError("SIGN_IN_REQUIRED", "Sign in to upload.", 401);
  }

  const { getUserByClerkId, createUser } = await import("@/lib/db/queries");
  const existing = await getUserByClerkId(clerkId);
  if (existing) return existing;

  // Clerk's webhook normally creates this row, but it can be late or missed.
  try {
    return await createUser(clerkId, await getSignedInEmail());
  } catch (err) {
    const createdMeanwhile = await getUserByClerkId(clerkId);
    if (createdMeanwhile) return createdMeanwhile;
    console.error("Could not load or create the user:", err);
    throw saveFailed();
  }
}

export interface UploadToSave {
  filename: string;
  contentHash: string;
  text: string;
  burnerMode: boolean;
  university?: string | null;
  courseCode?: string | null;
}

/** Save an upload to its owner's account and return the session ID. */
export async function saveUpload(user: User, upload: UploadToSave): Promise<string> {
  const { createSession } = await import("@/lib/db/queries");
  try {
    const session = await createSession(user.id, upload.filename, upload.contentHash, {
      university: upload.university,
      courseCode: upload.courseCode,
      burnerMode: upload.burnerMode,
      extractedText: upload.text,
    });
    return session.id;
  } catch (err) {
    console.error("Could not save upload:", err);
    throw saveFailed();
  }
}

function saveFailed() {
  return new UserFacingError(
    "SAVE_FAILED",
    "We couldn't save your upload. Please try again.",
    500
  );
}
