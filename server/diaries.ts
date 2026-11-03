import { and, desc, eq } from "drizzle-orm";
import { diaries } from "../drizzle/schema";
import { diaryIdentity, type DiaryInput } from "../shared/diary";
import { getDb } from "./db";

async function database() {
  const db = await getDb();
  if (!db) throw new Error("일기 보관함에 연결할 수 없습니다.");
  return db;
}

export async function listDiaries(ownerHash: string) {
  const db = await database();
  const rows = await db
    .select()
    .from(diaries)
    .where(eq(diaries.ownerHash, ownerHash))
    .orderBy(desc(diaries.date), desc(diaries.id));
  return rows.map(({ ownerHash: _ownerHash, favorite, ...entry }) => ({
    ...entry,
    favorite: Boolean(favorite),
  }));
}

export async function createDiary(ownerHash: string, data: DiaryInput) {
  const db = await database();
  const [result] = await db
    .insert(diaries)
    .values({ ...data, ownerHash, favorite: Number(data.favorite) })
    .$returningId();
  return { id: result.id };
}

// Adds exported diaries to this owner's collection, skipping ones already here
// (including repeats inside the same file), so importing twice is harmless.
export async function importDiaries(ownerHash: string, entries: DiaryInput[]) {
  const db = await database();
  const existing = await db
    .select({
      title: diaries.title,
      date: diaries.date,
      venue: diaries.venue,
      content: diaries.content,
    })
    .from(diaries)
    .where(eq(diaries.ownerHash, ownerHash));
  const seen = new Set(existing.map(diaryIdentity));
  const fresh = entries.filter(entry => {
    const identity = diaryIdentity(entry);
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
  if (fresh.length)
    await db.insert(diaries).values(
      fresh.map(entry => ({
        ...entry,
        ownerHash,
        favorite: Number(entry.favorite),
      }))
    );
  return { added: fresh.length, skipped: entries.length - fresh.length };
}

export async function updateDiary(
  ownerHash: string,
  id: number,
  data: DiaryInput
) {
  const db = await database();
  const condition = and(eq(diaries.id, id), eq(diaries.ownerHash, ownerHash));
  const [entry] = await db
    .select({ id: diaries.id })
    .from(diaries)
    .where(condition)
    .limit(1);
  if (!entry) return false;
  await db
    .update(diaries)
    .set({ ...data, favorite: Number(data.favorite), updatedAt: new Date() })
    .where(condition);
  return true;
}

export async function deleteDiary(ownerHash: string, id: number) {
  const db = await database();
  const condition = and(eq(diaries.id, id), eq(diaries.ownerHash, ownerHash));
  const [entry] = await db
    .select({ id: diaries.id })
    .from(diaries)
    .where(condition)
    .limit(1);
  if (!entry) return false;
  await db.delete(diaries).where(condition);
  return true;
}
