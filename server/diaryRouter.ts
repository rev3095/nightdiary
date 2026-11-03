import { createHash } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { diaryInputSchema, keySchema } from "../shared/diary";
import { createDiary, deleteDiary, listDiaries, updateDiary } from "./diaries";
import { publicProcedure, router } from "./_core/trpc";
import { getTheme } from "./themes";

async function validateTheme(themeId: number | null | undefined) {
  if (themeId && !(await getTheme(themeId))) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message:
        "선택한 테마를 찾을 수 없습니다. 다시 선택하거나 직접 입력해 주세요.",
    });
  }
}

const diaryProcedure = publicProcedure.use(({ ctx, next }) => {
  ctx.res.setHeader("Cache-Control", "private, no-store");
  const parsed = keySchema.safeParse(ctx.req.headers["x-diary-key"]);
  if (!parsed.success)
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "개인 열쇠가 필요합니다. 브라우저 저장소를 허용해 주세요.",
    });
  const ownerHash = createHash("sha256").update(parsed.data).digest("hex");
  return next({ ctx: { ...ctx, ownerHash } });
});

export const diaryRouter = router({
  list: diaryProcedure.query(({ ctx }) => listDiaries(ctx.ownerHash)),
  create: diaryProcedure
    .input(diaryInputSchema)
    .mutation(async ({ ctx, input }) => {
      await validateTheme(input.themeId);
      return createDiary(ctx.ownerHash, input);
    }),
  update: diaryProcedure
    .input(
      z.object({ id: z.number().int().positive(), data: diaryInputSchema })
    )
    .mutation(async ({ ctx, input }) => {
      await validateTheme(input.data.themeId);
      const success = await updateDiary(ctx.ownerHash, input.id, input.data);
      if (!success)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "이 객실의 일기를 찾을 수 없습니다.",
        });
      return { success: true };
    }),
  delete: diaryProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const success = await deleteDiary(ctx.ownerHash, input.id);
      if (!success)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "이 객실의 일기를 찾을 수 없습니다.",
        });
      return { success: true };
    }),
});
