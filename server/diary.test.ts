import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import type { TrpcContext } from "./_core/context";
import { diaryInputSchema, type DiaryInput } from "../shared/diary";

const db = vi.hoisted(() => ({
  listDiaries: vi.fn(),
  createDiary: vi.fn(),
  updateDiary: vi.fn(),
  deleteDiary: vi.fn(),
}));
vi.mock("./diaries", () => db);
import { appRouter } from "./routers";

const key = "a1".repeat(32);
const hash = createHash("sha256").update(key).digest("hex");
const data: DiaryInput = {
  title: "나의 첫 방탈출",
  date: "2026-10-15",
  venue: "나만의 매장",
  rating: 5,
  content: "마지막 문이 열리는 순간 모두 웃었다.",
  result: "escaped",
  genre: "fantasy",
  people: 3,
  minutes: 60,
  favorite: false,
  color: "teal",
};
function caller(token: string | undefined = key) {
  const headers: Record<string, string> = {};
  if (token) headers["x-diary-key"] = token;
  const setHeader = vi.fn();
  const ctx = {
    user: null,
    req: { headers },
    res: { setHeader },
  } as unknown as TrpcContext;
  return { api: appRouter.createCaller(ctx).diary, setHeader };
}

beforeEach(() => vi.resetAllMocks());
describe("private diary access", () => {
  it("only asks for diaries belonging to the hashed browser key", async () => {
    db.listDiaries.mockResolvedValue([]);
    const { api, setHeader } = caller();
    expect(await api.list()).toEqual([]);
    expect(db.listDiaries).toHaveBeenCalledWith(hash);
    expect(setHeader).toHaveBeenCalledWith(
      "Cache-Control",
      "private, no-store"
    );
  });
  it("rejects a missing key without querying the database", async () => {
    await expect(caller("").api.list()).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    expect(db.listDiaries).not.toHaveBeenCalled();
  });
  it("rejects a malformed key", async () => {
    await expect(caller("not-a-key").api.list()).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
  });
  it("different browser keys produce different ownership hashes", async () => {
    db.listDiaries.mockResolvedValue([]);
    await caller().api.list();
    await caller("b2".repeat(32)).api.list();
    expect(db.listDiaries.mock.calls[0][0]).not.toEqual(
      db.listDiaries.mock.calls[1][0]
    );
  });
});
describe("diary management", () => {
  it("creates and trims a valid diary", async () => {
    db.createDiary.mockResolvedValue({ id: 7 });
    expect(
      await caller().api.create({ ...data, title: `  ${data.title}  ` })
    ).toEqual({ id: 7 });
    expect(db.createDiary).toHaveBeenCalledWith(hash, data);
  });
  it("updates a diary using both owner and diary id", async () => {
    db.updateDiary.mockResolvedValue(true);
    expect(await caller().api.update({ id: 7, data })).toEqual({
      success: true,
    });
    expect(db.updateDiary).toHaveBeenCalledWith(hash, 7, data);
  });
  it("returns not found when another owner attempts an update", async () => {
    db.updateDiary.mockResolvedValue(false);
    await expect(caller().api.update({ id: 7, data })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
  it("deletes only through an owner-scoped query", async () => {
    db.deleteDiary.mockResolvedValue(true);
    expect(await caller().api.delete({ id: 7 })).toEqual({ success: true });
    expect(db.deleteDiary).toHaveBeenCalledWith(hash, 7);
  });
  it("rejects deleting a nonexistent or foreign diary", async () => {
    db.deleteDiary.mockResolvedValue(false);
    await expect(caller().api.delete({ id: 7 })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
  it("rejects sample ids from mutations", async () => {
    await expect(caller().api.delete({ id: -101 })).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
  });
});
describe("diary validation", () => {
  it("rejects blank title, venue and journal text", () => {
    for (const field of ["title", "venue", "content"] as const)
      expect(
        diaryInputSchema.safeParse({ ...data, [field]: "  " }).success
      ).toBe(false);
  });
  it("rejects impossible calendar dates", () => {
    expect(
      diaryInputSchema.safeParse({ ...data, date: "2026-02-30" }).success
    ).toBe(false);
  });
  it("rejects invalid stars and numeric ranges", () => {
    for (const invalid of [
      { rating: 0 },
      { rating: 6 },
      { people: 0 },
      { minutes: 301 },
    ])
      expect(diaryInputSchema.safeParse({ ...data, ...invalid }).success).toBe(
        false
      );
  });
  it("strips frontend metadata before saving", () => {
    expect(diaryInputSchema.parse({ ...data, id: 7, sample: true })).toEqual(
      data
    );
  });
});
