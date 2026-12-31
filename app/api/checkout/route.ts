import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { createCheckoutSession } from "@/lib/stripe/client";
import { getUserByClerkId } from "@/lib/db/queries";

const checkoutSchema = z.object({
  plan: z.enum(["student", "pro"]),
});

export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in to upgrade" } },
        { status: 401 }
      );
    }

    const user = await getUserByClerkId(clerkId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "USER_NOT_FOUND", message: "User not found" } },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { plan } = checkoutSchema.parse(body);

    const priceId = plan === "pro"
      ? process.env.STRIPE_PRO_PRICE_ID!
      : process.env.STRIPE_STUDENT_PRICE_ID!;

    const url = await createCheckoutSession(
      user.id,
      user.email,
      priceId,
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`
    );

    return NextResponse.json({ success: true, data: { url } });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { success: false, error: { code: "CHECKOUT_FAILED", message: "Checkout session creation failed" } },
      { status: 500 }
    );
  }
}
