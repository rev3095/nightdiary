import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  HERO_SCALE_MAX,
  SECTION_IDS,
  defaultSiteContent,
  normalizeSiteContent,
} from "../shared/siteContent";

const savedPath = path.resolve(
  import.meta.dirname,
  "../client/src/content/site.json"
);

describe("site content", () => {
  it("falls back to defaults for missing or malformed input", () => {
    expect(normalizeSiteContent(undefined)).toEqual(defaultSiteContent);
    expect(normalizeSiteContent("nope")).toEqual(defaultSiteContent);
    expect(
      normalizeSiteContent({ hero: { title: 42 }, nav: [] }).hero.title
    ).toBe(defaultSiteContent.hero.title);
  });

  it("keeps edited copy and drops unknown keys", () => {
    const content = normalizeSiteContent({
      hero: { title: "새 제목", extra: "x" },
      unknown: true,
    });
    expect(content.hero.title).toBe("새 제목");
    expect(content.hero).not.toHaveProperty("extra");
    expect(content).not.toHaveProperty("unknown");
  });

  it("repairs section order and hidden list", () => {
    const content = normalizeSiteContent({
      layout: {
        order: ["quote", "quote", "bogus", "hero"],
        hidden: ["stats", "x"],
      },
    });
    expect(content.layout.order.slice(0, 2)).toEqual(["quote", "hero"]);
    expect([...content.layout.order].sort()).toEqual([...SECTION_IDS].sort());
    expect(content.layout.hidden).toEqual(["stats"]);
  });

  it("rejects unsafe design values", () => {
    const { design } = normalizeSiteContent({
      design: {
        background: "red; color: blue",
        gold: "#ABCDEF",
        serifFont: "Comic Sans MS",
        sansFont: "Gowun Dodum",
        heroImage: 'https://x.test/a.jpg"); background: url(evil',
        heroScale: 9,
      },
    });
    expect(design.background).toBe(defaultSiteContent.design.background);
    expect(design.gold).toBe("#abcdef");
    expect(design.serifFont).toBe(defaultSiteContent.design.serifFont);
    expect(design.sansFont).toBe("Gowun Dodum");
    expect(design.heroImage).toBe(defaultSiteContent.design.heroImage);
    expect(design.heroScale).toBe(HERO_SCALE_MAX);
    expect(
      normalizeSiteContent({ design: { heroImage: "/hero.jpg" } }).design
        .heroImage
    ).toBe("/hero.jpg");
    expect(
      normalizeSiteContent({ design: { heroImage: "//evil.test/a.jpg" } })
        .design.heroImage
    ).toBe(defaultSiteContent.design.heroImage);
  });

  it("stores a saved file that is already normalized", () => {
    const saved = JSON.parse(fs.readFileSync(savedPath, "utf-8"));
    expect(normalizeSiteContent(saved)).toEqual(saved);
  });
});
