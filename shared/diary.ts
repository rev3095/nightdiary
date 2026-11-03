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
