import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const auth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({ auth, currentUser: vi.fn() }));

import DashboardPage from "@/app/(dashboard)/dashboard/page";
import { getSignedInClerkId } from "@/lib/auth";

describe("/dashboard in demo mode without Clerk", () => {
  beforeEach(() => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    // What Clerk really does when its middleware isn't running.
    auth.mockReset().mockImplementation(() => {
      throw new Error("Clerk: auth() was called but Clerk can't detect usage of clerkMiddleware()");
    });
  });

  it.each([[""], ["pk_test_your_key_here"]])("renders with the Clerk key %j", async (key) => {
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", key);
    const html = renderToStaticMarkup(await DashboardPage());
    expect(html).toContain("/dashboard/upload");
    expect(auth).not.toHaveBeenCalled();
  });

  it("still asks Clerk who is signed in when Clerk is set up", async () => {
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test_configured");
    auth.mockReset().mockResolvedValue({ userId: "clerk_ada" });
    expect(await getSignedInClerkId()).toBe("clerk_ada");
  });
});
