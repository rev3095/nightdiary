import { z } from "zod";

export const regions = [
  "서울",
  "경기",
  "인천",
  "부산",
  "대구",
  "대전",
  "광주",
  "울산",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
  "세종",
] as const;
export const themeSearchSchema = z.object({
  query: z.string().trim().max(100).default(""),
  region: z.enum(regions).optional(),
  sort: z.enum(["title", "newest", "duration"]).default("title"),
  page: z.number().int().min(1).max(10000).default(1),
  limit: z.number().int().min(1).max(48).default(12),
});
export type ThemeSearchInput = z.input<typeof themeSearchSchema>;
export type ThemeSearch = z.output<typeof themeSearchSchema>;

export const themeImportSchema = z.object({
  title: z.string().trim().min(1).max(100),
  store: z.string().trim().min(1).max(120),
  region: z.enum(regions),
  district: z.string().trim().max(100).default(""),
  minutes: z.number().int().min(1).max(300).nullable().optional(),
  price: z.number().int().min(0).max(1000000).nullable().optional(),
  genre: z
    .enum(["fantasy", "mystery", "horror", "adventure", "emotion"])
    .nullable()
    .optional(),
  sourceUrl: z.string().url().startsWith("https://").max(1000),
  checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type ThemeImport = z.output<typeof themeImportSchema>;
export type ThemeEntry = {
  id: number;
  title: string;
  store: string;
  region: string;
  district: string;
  minutes: number | null;
  price: number | null;
  genre: "fantasy" | "mystery" | "horror" | "adventure" | "emotion" | null;
  sourceUrl: string;
  checkedAt: string;
};
export type ThemeSearchResult = {
  items: ThemeEntry[];
  total: number;
  page: number;
  pages: number;
};
export function themeVenue(theme: Pick<ThemeEntry, "title" | "store">) {
  return `${theme.store} · ${theme.title}`.slice(0, 120);
}
