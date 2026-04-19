import { describe, expect, it } from "vitest";
import { buildListingRequestNotification, listingRequestInputSchema } from "./listingRequests";

describe("listingRequestInputSchema", () => {
  it("accepts a valid public listing request payload", () => {
    const parsed = listingRequestInputSchema.parse({
      companyName: "Quebec Electric Co.",
      contactName: "Alex Martin",
      email: "alex@example.com",
      phone: "+1 514-555-0123",
      tradeCategory: "electrical",
      city: "Laval",
      serviceArea: "Laval and North Shore",
      website: "https://example.com",
      message: "We would like to be listed.",
    });

    expect(parsed.companyName).toBe("Quebec Electric Co.");
    expect(parsed.tradeCategory).toBe("electrical");
  });

  it("rejects an invalid email", () => {
    expect(() =>
      listingRequestInputSchema.parse({
        companyName: "Broken Payload",
        contactName: "Alex Martin",
        email: "not-an-email",
        phone: "+1 514-555-0123",
        tradeCategory: "plumbing",
        city: "Montreal",
        serviceArea: "",
        website: "",
        message: "",
      }),
    ).toThrow();
  });
});

describe("buildListingRequestNotification", () => {
  it("formats the owner notification content", () => {
    const notification = buildListingRequestNotification({
      companyName: "Quebec Electric Co.",
      contactName: "Alex Martin",
      email: "alex@example.com",
      phone: "+1 514-555-0123",
      tradeCategory: "electrical",
      city: "Laval",
      serviceArea: "Laval and North Shore",
      website: "https://example.com",
      message: "We would like to be listed.",
    });

    expect(notification.title).toContain("Quebec Electric Co.");
    expect(notification.content).toContain("Trade category: electrical");
    expect(notification.content).toContain("City: Laval");
  });
});
