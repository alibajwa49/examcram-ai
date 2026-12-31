import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/db/queries";

export async function POST(request: NextRequest) {
  try {
    const secret = process.env.CLERK_WEBHOOK_SECRET;
    const bodyText = await request.text();

    let event: { type?: string; data?: { id?: string; email_addresses?: { email_address: string }[] } };

    if (secret) {
      const svixId = request.headers.get("svix-id");
      const svixTimestamp = request.headers.get("svix-timestamp");
      const svixSignature = request.headers.get("svix-signature");

      if (!svixId || !svixTimestamp || !svixSignature) {
        return NextResponse.json(
          { success: false, error: { code: "MISSING_HEADERS", message: "Missing Svix headers" } },
          { status: 400 }
        );
      }

      const { Webhook } = await import("svix");
      const wh = new Webhook(secret);

      try {
        event = wh.verify(bodyText, {
          "svix-id": svixId,
          "svix-timestamp": svixTimestamp,
          "svix-signature": svixSignature,
        }) as typeof event;
      } catch (err) {
        console.error("Svix verification failed:", err);
        return NextResponse.json(
          { success: false, error: { code: "BAD_SIGNATURE", message: "Invalid webhook signature" } },
          { status: 401 }
        );
      }
    } else {
      event = JSON.parse(bodyText);
    }

    if (event.type === "user.created" && event.data?.id) {
      const email = event.data.email_addresses?.[0]?.email_address || "";
      try {
        await createUser(event.data.id, email);
      } catch (err) {
        console.error("createUser failed (likely duplicate):", err);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Clerk webhook error:", error);
    return NextResponse.json(
      { success: false, error: { code: "WEBHOOK_FAILED", message: "Webhook processing failed" } },
      { status: 500 }
    );
  }
}
