import { z } from "zod";

export const listingRequestInputSchema = z.object({
  companyName: z.string().trim().min(2).max(191),
  contactName: z.string().trim().min(2).max(191),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().min(7).max(64),
  tradeCategory: z.enum(["plumbing", "electrical", "construction", "other"]),
  city: z.string().trim().min(2).max(128),
  serviceArea: z.string().trim().max(1000).optional().or(z.literal("")),
  website: z.string().trim().url().max(512).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type ListingRequestInput = z.infer<typeof listingRequestInputSchema>;

export function buildListingRequestNotification(input: ListingRequestInput) {
  const lines = [
    `Company: ${input.companyName}`,
    `Contact: ${input.contactName}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    `Trade category: ${input.tradeCategory}`,
    `City: ${input.city}`,
    `Service area: ${input.serviceArea || "Not provided"}`,
    `Website: ${input.website || "Not provided"}`,
    `Message: ${input.message || "Not provided"}`,
  ];

  return {
    title: `New Quebec Trades listing request: ${input.companyName}`,
    content: lines.join("\n"),
  };
}
