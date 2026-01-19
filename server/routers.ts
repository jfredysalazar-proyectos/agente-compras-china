import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { searchProducts } from "./services/productSearchService";
import { calculateFinalPrice } from "./utils/priceCalculator";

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

  search: router({
    byKeyword: publicProcedure
      .input(
        z.object({
          query: z.string().min(1),
          platform: z.enum(["1688", "taobao", "both"]),
          page: z.number().int().positive().default(1),
          limit: z.number().int().positive().max(100).default(20),
        })
      )
      .query(async ({ input }) => {
        return searchProducts({
          query: input.query,
          platform: input.platform,
          page: input.page,
          limit: input.limit,
        });
      }),

    byImage: publicProcedure
      .input(
        z.object({
          imageUrl: z.string().url(),
          platform: z.enum(["1688", "taobao", "both"]),
          page: z.number().int().positive().default(1),
          limit: z.number().int().positive().max(100).default(20),
        })
      )
      .query(async ({ input }) => {
        return searchProducts({
          imageUrl: input.imageUrl,
          platform: input.platform,
          page: input.page,
          limit: input.limit,
        });
      }),

    byLink: publicProcedure
      .input(
        z.object({
          productLink: z.string().url(),
        })
      )
      .query(async ({ input }) => {
        return searchProducts({
          productLink: input.productLink,
          platform: "both",
        });
      }),
  }),

  pricing: router({
    calculate: publicProcedure
      .input(
        z.object({
          priceCny: z.number().positive(),
          cnyToUsdRate: z.number().positive().default(0.138),
          shippingCostCny: z.number().nonnegative().default(10),
          commissionPercentage: z.number().nonnegative().max(100).default(15),
        })
      )
      .query(({ input }) => {
        return calculateFinalPrice(input);
      }),
  }),

  preferences: router({
    getSettings: protectedProcedure.query(({ ctx }) => {
      return {
        commissionPercentage: 15,
        shippingCostCny: 10,
        cnyToUsdRate: 0.138,
      };
    }),

    updateSettings: protectedProcedure
      .input(
        z.object({
          commissionPercentage: z.number().nonnegative().max(100).optional(),
          shippingCostCny: z.number().nonnegative().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        console.log(`[Preferences] Updated for user ${ctx.user.id}:`, input);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
