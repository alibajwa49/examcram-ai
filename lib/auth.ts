import { auth, currentUser } from "@clerk/nextjs/server";

/** False when Clerk's keys are missing or still the template placeholder. */
export function isClerkConfigured(): boolean {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  return Boolean(key) && key !== "pk_test_your_key_here";
}

/**
 * The signed-in Clerk user's ID, or null when nobody is signed in.
 * Clerk's auth() throws if Clerk isn't running, so don't call it in that case.
 */
export async function getSignedInClerkId(): Promise<string | null> {
  if (!isClerkConfigured()) return null;
  const { userId } = await auth();
  return userId;
}

export async function getSignedInEmail(): Promise<string> {
  const user = await currentUser();
  return user?.primaryEmailAddress?.emailAddress ?? "";
}
