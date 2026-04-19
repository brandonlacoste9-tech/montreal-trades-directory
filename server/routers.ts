import { COOKIE_NAME } from "@shared/const";
import { contractorCheckoutInputSchema, getContractorPlan } from "@shared/contractorPlans";
import { createListingRequest } from "./db";
import { notifyOwner } from "./_core/notification";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { buildListingRequestNotification, listingRequestInputSchema } from "./listingRequests";
import { normalizeOrigin, getStripeClient } from "./stripe";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  listingRequests: router({
    submit: publicProcedure
      .input(listingRequestInputSchema)
      .mutation(async ({ input }) => {
        const created = await createListingRequest({
          companyName: input.companyName,
          contactName: input.contactName,
          email: input.email,
          phone: input.phone,
          tradeCategory: input.tradeCategory,
          city: input.city,
          serviceArea: input.serviceArea || null,
          website: input.website || null,
          message: input.message || null,
        });

        const notification = buildListingRequestNotification(input);
        await notifyOwner(notification);

        return {
          success: true,
          id: created.id,
        } as const;
      }),
  }),
  contractorSales: router({
    createCheckoutSession: publicProcedure
      .input(contractorCheckoutInputSchema)
      .mutation(async ({ ctx, input }) => {
        const plan = getContractorPlan(input.planId);

        if (!plan) {
          throw new Error("Selected plan was not found.");
        }

        const stripe = getStripeClient();
        const originHeader = typeof ctx.req.headers.origin === "string" ? ctx.req.headers.origin : undefined;
        const baseUrl = normalizeOrigin(originHeader);
        const session = await stripe.checkout.sessions.create({
          mode: plan.billingMode === "subscription" ? "subscription" : "payment",
          allow_promotion_codes: true,
          customer_email: input.email,
          client_reference_id: input.email,
          success_url: `${baseUrl}/for-contractors?checkout=success&plan=${plan.id}`,
          cancel_url: `${baseUrl}/for-contractors?checkout=cancelled&plan=${plan.id}`,
          metadata: {
            plan_id: plan.id,
            company_name: input.companyName,
            contact_name: input.contactName,
            customer_email: input.email,
            customer_phone: input.phone,
            city: input.city,
            website: input.website || "",
            notes: input.notes || "",
          },
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: "cad",
                unit_amount: plan.amountCents,
                product_data: {
                  name: plan.name.en,
                  description: plan.summary.en,
                  metadata: {
                    plan_id: plan.id,
                  },
                },
                ...(plan.billingMode === "subscription"
                  ? {
                      recurring: {
                        interval: "month" as const,
                      },
                    }
                  : {}),
              },
            },
          ],
        });

        return {
          checkoutUrl: session.url,
        } as const;
      }),
  }),
});

export type AppRouter = typeof appRouter;
