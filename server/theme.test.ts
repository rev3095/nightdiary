import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";
import {
  themeImportSchema,
  themeSearchSchema,
  themeVenue,
} from "../shared/theme";
const themes = vi.hoisted(() => ({
  searchThemes: vi.fn(),
  getTheme: vi.fn(),
  themeStats: vi.fn(),
}));
const diaries = vi.hoisted(() => ({
  listDiaries: vi.fn(),
  createDiary: vi.fn(),
  updateDiary: vi.fn(),
  deleteDiary: vi.fn(),
}));
vi.mock("./themes", () => themes);
vi.mock("./diaries", () => diaries);
import { appRouter } from "./routers";
const theme = {
  id: 3,
  title: "위저드",
  store: "테스트 매장",
  region: "서울",
  district: "강남",
  minutes: 60,
  price: null,
  genre: null,
  sourceUrl: "https://example.com/themes",
  checkedAt: "2026-10-26",
};
const diary = {
  title: "테마의 기억",
  date: "2026-10-26",
  venue: "테스트 매장",
  rating: 5,
  content: "그날의 기록",
  result: "escaped" as const,
  genre: "fantasy" as const,
  people: 2,
  minutes: 60,
  favorite: false,
  color: "teal" as const,
};
function caller() {
  return appRouter.createCaller({
    user: null,
    req: { headers: { "x-diary-key": "a1".repeat(32) } },
    res: { setHeader: vi.fn() },
  } as unknown as TrpcContext);
}
beforeEach(() => vi.resetAllMocks());
describe("catalog API", () => {
  it("passes normalized default search and uses no private diary data", async () => {
    themes.searchThemes.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      pages: 1,
    });
    await caller().theme.search({ query: "  강남 위저드  " });
    expect(themes.searchThemes).toHaveBeenCalledWith({
      query: "강남 위저드",
      sort: "title",
      page: 1,
      limit: 12,
    });
    expect(diaries.listDiaries).not.toHaveBeenCalled();
  });
  it("rejects invalid region and unbounded page size", () => {
    expect(themeSearchSchema.safeParse({ region: "없는지역" }).success).toBe(
      false
    );
    expect(themeSearchSchema.safeParse({ limit: 1000 }).success).toBe(false);
  });
  it("returns a specific catalog theme", async () => {
    themes.getTheme.mockResolvedValue(theme);
    expect(await caller().theme.get({ id: 3 })).toEqual(theme);
  });
  it("returns not found for an unknown theme", async () => {
    themes.getTheme.mockResolvedValue(undefined);
    await expect(caller().theme.get({ id: 3 })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
  it("preserves selected theme on diary save", async () => {
    themes.getTheme.mockResolvedValue(theme);
    diaries.createDiary.mockResolvedValue({ id: 10 });
    await caller().diary.create({ ...diary, themeId: 3 });
    expect(diaries.createDiary.mock.calls[0][1].themeId).toBe(3);
  });
  it("rejects a forged theme id before saving", async () => {
    themes.getTheme.mockResolvedValue(undefined);
    await expect(
      caller().diary.create({ ...diary, themeId: 999 })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(diaries.createDiary).not.toHaveBeenCalled();
  });
  it("allows manual diaries without a catalog link", async () => {
    diaries.createDiary.mockResolvedValue({ id: 10 });
    await caller().diary.create({ ...diary, themeId: null });
    expect(themes.getTheme).not.toHaveBeenCalled();
  });
  it("requires a safe HTTPS source when importing data", () => {
    expect(
      themeImportSchema.safeParse({
        ...theme,
        sourceUrl: "javascript:alert(1)",
      }).success
    ).toBe(false);
    expect(themeImportSchema.safeParse(theme).success).toBe(true);
  });
  it("builds a venue snapshot within diary limits", () => {
    expect(themeVenue(theme)).toBe("테스트 매장 · 위저드");
    expect(
      themeVenue({ title: "가".repeat(100), store: "나".repeat(120) }).length
    ).toBe(120);
  });
});
