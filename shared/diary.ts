import { z } from "zod";

export const diaryInputSchema = z.object({
  themeId: z.number().int().positive().nullable().optional(),
  title: z.string().trim().min(1, "이야기의 제목을 적어 주세요.").max(100),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(value => {
      const date = new Date(`${value}T00:00:00Z`);
      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "올바른 날짜를 선택해 주세요."),
  venue: z.string().trim().min(1, "방탈출 장소를 적어 주세요.").max(120),
  rating: z.number().int().min(1).max(5),
  content: z
    .string()
    .trim()
    .min(1, "기억하고 싶은 순간을 적어 주세요.")
    .max(20000),
  result: z.enum(["escaped", "failed"]),
  genre: z.enum(["fantasy", "mystery", "horror", "adventure", "emotion"]),
  people: z.number().int().min(1).max(20),
  minutes: z.number().int().min(1).max(300),
  favorite: z.boolean(),
  color: z.enum(["teal", "walnut", "indigo", "burgundy"]),
});

export const keySchema = z
  .string()
  .regex(/^[a-f0-9]{64}$/, "개인 열쇠를 확인할 수 없습니다.");
export type DiaryInput = z.infer<typeof diaryInputSchema>;

export const MAX_IMPORT_DIARIES = 500;
export const diaryImportSchema = z.object({
  entries: z.array(diaryInputSchema).min(1).max(MAX_IMPORT_DIARIES),
});

// Reads a file made by "나의 기록 내려받기" ({ diaries: [...] }) or a bare array.
// Ids and timestamps are dropped; entries that fail validation are counted, not kept.
export function parseDiaryExport(raw: unknown): {
  entries: DiaryInput[];
  invalid: number;
} {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === "object" &&
        raw !== null &&
        Array.isArray((raw as { diaries?: unknown }).diaries)
      ? (raw as { diaries: unknown[] }).diaries
      : null;
  if (!list) return { entries: [], invalid: 0 };
  const entries: DiaryInput[] = [];
  let invalid = 0;
  for (const item of list) {
    const parsed = diaryInputSchema.safeParse(item);
    if (parsed.success) entries.push(parsed.data);
    else invalid++;
  }
  return { entries, invalid };
}

// Two diaries with the same title, date, venue and text count as the same memory.
export function diaryIdentity(
  entry: Pick<DiaryInput, "title" | "date" | "venue" | "content">
) {
  return JSON.stringify([entry.title, entry.date, entry.venue, entry.content]);
}
export type DiaryEntry = DiaryInput & {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  sample?: boolean;
};
export const genres: Record<DiaryInput["genre"], string> = {
  fantasy: "판타지",
  mystery: "미스터리",
  horror: "공포",
  adventure: "어드벤처",
  emotion: "감성",
};
