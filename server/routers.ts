import { COOKIE_NAME } from "@shared/const";
import { createListingRequest } from "./db";
import { notifyOwner } from "./_core/notification";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { buildListingRequestNotification, listingRequestInputSchema } from "./listingRequests";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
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
});

export type AppRouter = typeof appRouter;
