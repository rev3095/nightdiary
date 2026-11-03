import {
  and,
  asc,
  count,
  countDistinct,
  desc,
  eq,
  like,
  max,
  or,
  sql,
} from "drizzle-orm";
import { escapeThemes } from "../drizzle/schema";
import type {
  ThemeEntry,
  ThemeSearch,
  ThemeSearchResult,
} from "../shared/theme";
import { getDb } from "./db";

async function database() {
  const db = await getDb();
  if (!db) throw new Error("테마 보관함에 연결할 수 없습니다.");
  return db;
}
const selection = {
  id: escapeThemes.id,
  title: escapeThemes.title,
  store: escapeThemes.store,
  region: escapeThemes.region,
  district: escapeThemes.district,
  minutes: escapeThemes.minutes,
  price: escapeThemes.price,
  genre: escapeThemes.genre,
  sourceUrl: escapeThemes.sourceUrl,
  checkedAt: escapeThemes.checkedAt,
};
export function escapeSearchTerm(value: string) {
  return value.replace(/[\\%_]/g, c => `\\${c}`);
}
export async function searchThemes(
  input: ThemeSearch
): Promise<ThemeSearchResult> {
  const db = await database();
  const terms = input.query.split(/\s+/).filter(Boolean).slice(0, 8);
  const condition = and(
    input.region ? eq(escapeThemes.region, input.region) : undefined,
    ...terms.map(term => {
      const pattern = `%${escapeSearchTerm(term)}%`;
      return or(
        like(escapeThemes.title, pattern),
        like(escapeThemes.store, pattern),
        like(escapeThemes.region, pattern),
        like(escapeThemes.district, pattern)
      );
    })
  );
  const [counter] = await db
    .select({ total: count() })
    .from(escapeThemes)
    .where(condition);
  const total = Number(counter.total);
  const pages = Math.max(1, Math.ceil(total / input.limit));
  const page = Math.min(input.page, pages);
  const order =
    input.sort === "newest"
      ? [desc(escapeThemes.checkedAt), desc(escapeThemes.id)]
      : input.sort === "duration"
        ? [
            sql`${escapeThemes.minutes} IS NULL`,
            asc(escapeThemes.minutes),
            asc(escapeThemes.title),
            asc(escapeThemes.id),
          ]
        : [
            asc(escapeThemes.title),
            asc(escapeThemes.store),
            asc(escapeThemes.id),
          ];
  const items = await db
    .select(selection)
    .from(escapeThemes)
    .where(condition)
    .orderBy(...order)
    .limit(input.limit)
    .offset((page - 1) * input.limit);
  return { items, total, page, pages };
}
export async function getTheme(id: number): Promise<ThemeEntry | undefined> {
  const db = await database();
  const [theme] = await db
    .select(selection)
    .from(escapeThemes)
    .where(eq(escapeThemes.id, id))
    .limit(1);
  return theme;
}
export async function themeStats() {
  const db = await database();
  const [stats] = await db
    .select({
      total: count(),
      stores: countDistinct(escapeThemes.store),
      checkedAt: max(escapeThemes.checkedAt),
    })
    .from(escapeThemes);
  const regionRows = await db
    .selectDistinct({ region: escapeThemes.region })
    .from(escapeThemes)
    .orderBy(asc(escapeThemes.region));
  return {
    total: Number(stats.total),
    stores: Number(stats.stores),
    checkedAt: stats.checkedAt,
    regions: regionRows.map(r => r.region),
  };
}
