import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

const mocks = vi.hoisted(() => ({
  constructEvent: vi.fn(),
  notifyOwner: vi.fn(),
}));

vi.mock("./stripe", () => ({
  getStripeClient: () => ({
    webhooks: {
      constructEvent: mocks.constructEvent,
    },
  }),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: mocks.notifyOwner,
}));

import { stripeWebhookHandler } from "./stripeWebhook";

function createResponse() {
  const response = {
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  } satisfies Partial<Response> & {
    statusCode: number;
    body: unknown;
    status: (code: number) => Response;
    json: (payload: unknown) => Response;
  };

  return response as Response & { statusCode: number; body: unknown };
}

describe("stripeWebhookHandler", () => {
  beforeEach(() => {
    mocks.constructEvent.mockReset();
    mocks.notifyOwner.mockReset();
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_secret";
  });

  it("returns the verification payload for Stripe test events", async () => {
    mocks.constructEvent.mockReturnValue({
      id: "evt_test_123",
      type: "payment_intent.succeeded",
      created: 1,
    });

    const req = {
      headers: {
        "stripe-signature": "test-signature",
      },
      body: Buffer.from("{}"),
    } as Request;

    const res = createResponse();
    await stripeWebhookHandler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ verified: true });
    expect(mocks.notifyOwner).not.toHaveBeenCalled();
  });

  it("notifies the owner when a checkout session completes", async () => {
    mocks.constructEvent.mockReturnValue({
      id: "evt_live_123",
      type: "checkout.session.completed",
      created: 1_777_777_777,
      data: {
        object: {
          id: "cs_test_123",
          customer: "cus_123",
          payment_intent: "pi_123",
          subscription: "sub_123",
          customer_details: {
            email: "owner@example.com",
          },
          metadata: {
            plan_id: "verified-monthly",
            company_name: "Quebec Verified Electric",
            contact_name: "Rene Boucher",
            customer_email: "owner@example.com",
            customer_phone: "514-555-0100",
            city: "Montreal",
            website: "https://verified.example.com",
          },
        },
      },
    });

    const req = {
      headers: {
        "stripe-signature": "live-signature",
      },
      body: Buffer.from("{}"),
    } as Request;

    const res = createResponse();
    await stripeWebhookHandler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ received: true });
    expect(mocks.notifyOwner).toHaveBeenCalledTimes(1);
    expect(mocks.notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        title: expect.stringContaining("Quebec Verified Electric"),
        content: expect.stringContaining("verified-monthly"),
      }),
    );
  });
});
