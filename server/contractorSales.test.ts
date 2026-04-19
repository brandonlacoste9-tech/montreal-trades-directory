import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const mocks = vi.hoisted(() => ({
  checkoutCreate: vi.fn(),
}));

vi.mock("./stripe", () => ({
  getStripeClient: () => ({
    checkout: {
      sessions: {
        create: mocks.checkoutCreate,
      },
    },
  }),
  normalizeOrigin: (origin?: string) => origin ?? "http://localhost:3000",
}));

import { appRouter } from "./routers";

function createPublicContext(origin = "https://quebectrades.manus.space"): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {
        origin,
      },
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("contractorSales.createCheckoutSession", () => {
  beforeEach(() => {
    mocks.checkoutCreate.mockReset();
  });

  it("creates a subscription checkout session for monthly plans", async () => {
    mocks.checkoutCreate.mockResolvedValue({
      url: "https://checkout.stripe.com/subscription-session",
    });

    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.contractorSales.createCheckoutSession({
      planId: "featured-monthly",
      companyName: "North Shore Electric",
      contactName: "Alex Martin",
      email: "alex@example.com",
      phone: "514-555-0101",
      city: "Laval",
      website: "https://northshore.example.com",
      notes: "Interested in homepage placement.",
    });

    expect(result).toEqual({ checkoutUrl: "https://checkout.stripe.com/subscription-session" });
    expect(mocks.checkoutCreate).toHaveBeenCalledTimes(1);
    expect(mocks.checkoutCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "subscription",
        customer_email: "alex@example.com",
        success_url: "https://quebectrades.manus.space/for-contractors?checkout=success&plan=featured-monthly",
        cancel_url: "https://quebectrades.manus.space/for-contractors?checkout=cancelled&plan=featured-monthly",
        metadata: expect.objectContaining({
          plan_id: "featured-monthly",
          company_name: "North Shore Electric",
        }),
      }),
    );
  });

  it("creates a one-time checkout session for the premium profile setup plan", async () => {
    mocks.checkoutCreate.mockResolvedValue({
      url: "https://checkout.stripe.com/payment-session",
    });

    const caller = appRouter.createCaller(createPublicContext("https://preview.quebectrades.ca"));
    const result = await caller.contractorSales.createCheckoutSession({
      planId: "premium-profile",
      companyName: "Atelier Construction Quebec",
      contactName: "Marie Gagnon",
      email: "marie@example.com",
      phone: "418-555-0199",
      city: "Quebec City",
      website: "",
      notes: "Need help polishing the profile copy.",
    });

    expect(result).toEqual({ checkoutUrl: "https://checkout.stripe.com/payment-session" });
    expect(mocks.checkoutCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "payment",
        success_url: "https://preview.quebectrades.ca/for-contractors?checkout=success&plan=premium-profile",
        cancel_url: "https://preview.quebectrades.ca/for-contractors?checkout=cancelled&plan=premium-profile",
      }),
    );
  });
});
