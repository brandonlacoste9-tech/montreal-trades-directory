import type { Request, Response } from "express";
import { notifyOwner } from "./_core/notification";
import { getStripeClient } from "./stripe";

export async function stripeWebhookHandler(req: Request, res: Response) {
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || Array.isArray(signature)) {
    return res.status(400).json({ error: "Missing Stripe signature." });
  }

  if (!webhookSecret) {
    return res.status(500).json({ error: "Stripe webhook secret is not configured." });
  }

  try {
    const stripe = getStripeClient();
    const event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);

    if (event.id.startsWith("evt_test_")) {
      console.log("[Stripe webhook] Test event detected, returning verification response");
      return res.json({ verified: true });
    }

    console.log("[Stripe webhook] Received", {
      type: event.type,
      id: event.id,
      created: event.created,
    });

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const metadata = session.metadata ?? {};
      const lines = [
        `Stripe event: ${event.type}`,
        `Event ID: ${event.id}`,
        `Timestamp: ${new Date(event.created * 1000).toISOString()}`,
        `Plan: ${metadata.plan_id || "Unknown"}`,
        `Company: ${metadata.company_name || "Unknown"}`,
        `Contact: ${metadata.contact_name || "Unknown"}`,
        `Email: ${metadata.customer_email || session.customer_details?.email || "Unknown"}`,
        `Phone: ${metadata.customer_phone || "Unknown"}`,
        `City: ${metadata.city || "Unknown"}`,
        `Website: ${metadata.website || "Not provided"}`,
        `Checkout Session ID: ${session.id}`,
        `Customer ID: ${typeof session.customer === "string" ? session.customer : "Not provided"}`,
        `Payment Intent ID: ${typeof session.payment_intent === "string" ? session.payment_intent : "Not provided"}`,
        `Subscription ID: ${typeof session.subscription === "string" ? session.subscription : "Not provided"}`,
      ];

      await notifyOwner({
        title: `Quebec Trades contractor checkout completed: ${metadata.company_name || metadata.plan_id || session.id}`,
        content: lines.join("\n"),
      });
    }

    return res.json({ received: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook verification failed.";
    console.error("[Stripe webhook] Verification failed", message);
    return res.status(400).json({ error: message });
  }
}
