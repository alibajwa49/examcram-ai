import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const hasClerk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY !== "pk_test_your_key_here";

export default async function middleware(req: NextRequest) {
  if (hasClerk) {
    const { clerkMiddleware, createRouteMatcher } = await import("@clerk/nextjs/server");
    const isProtectedRoute = createRouteMatcher([
      "/dashboard(.*)",
      "/upload(.*)",
      "/results(.*)",
      "/subject(.*)",
      "/night-before(.*)",
    ]);
    const handler = clerkMiddleware((auth, request) => {
      if (isProtectedRoute(request)) {
        auth().protect();
      }
    });
    return handler(req, {} as any);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
