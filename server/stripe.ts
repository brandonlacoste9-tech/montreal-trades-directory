import Stripe from "stripe";

let stripeClient: Stripe | null = null;

export function getStripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("Stripe is not configured.");
  }

  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2026-03-25.dahlia",
    });
  }

  return stripeClient;
}

export function normalizeOrigin(origin?: string) {
  if (!origin) return "http://localhost:3000";

  try {
    const url = new URL(origin);
    return url.origin;
  } catch {
    return "http://localhost:3000";
  }
}
