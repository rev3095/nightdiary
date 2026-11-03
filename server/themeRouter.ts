import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { themeSearchSchema } from "../shared/theme";
import { publicProcedure, router } from "./_core/trpc";
import { getTheme, searchThemes, themeStats } from "./themes";

export const themeRouter = router({
  search: publicProcedure
    .input(themeSearchSchema)
    .query(({ input }) => searchThemes(input)),
  stats: publicProcedure.query(() => themeStats()),
  get: publicProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .query(async ({ input }) => {
      const theme = await getTheme(input.id);
      if (!theme)
        throw new TRPCError({
          code: "NOT_FOUND",
          message:
            "이 테마를 찾을 수 없습니다. 직접 입력하거나 다른 테마를 선택해 주세요.",
        });
      return theme;
    }),
});
