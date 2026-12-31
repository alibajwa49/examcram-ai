import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/client";
import { updateUserPlan } from "@/lib/db/queries";
import { supabaseAdmin } from "@/lib/db/supabase";
import type { Plan } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const sig = request.headers.get("stripe-signature")!;

    const event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        if (!userId) break;

        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );
        const priceId = subscription.items.data[0]?.price.id;

        let plan: Plan = "student";
        if (priceId === process.env.STRIPE_PRO_PRICE_ID) {
          plan = "pro";
        }

        await updateUserPlan(userId, plan);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const { data } = await supabaseAdmin
          .from("users")
          .select("id")
          .eq("stripe_customer_id", subscription.customer)
          .single();

        if (data) {
          await updateUserPlan(data.id, "free");
        }
        break;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return NextResponse.json(
      { success: false, error: { code: "WEBHOOK_FAILED", message: "Webhook processing failed" } },
      { status: 500 }
    );
  }
}
