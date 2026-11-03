// Editable site copy, layout and design tokens. The saved values live in
// client/src/content/site.json and are written by the dev-only /editor page.

export const SECTION_IDS = [
  "hero",
  "stats",
  "invitation",
  "corridor",
  "quote",
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: "첫 화면 (히어로)",
  stats: "나의 기록 요약",
  invitation: "테마 찾기 안내",
  corridor: "기억의 복도 (일기 목록)",
  quote: "인용문",
};

export type FontRole = "serif" | "sans" | "latin";
export type FontOption = {
  family: string;
  fallback: string;
  // Google Fonts axis spec; null when the font ships with index.html.
  google: string | null;
};

export const FONT_OPTIONS: Record<FontRole, FontOption[]> = {
  serif: [
    { family: "Noto Serif KR", fallback: "serif", google: null },
    { family: "Nanum Myeongjo", fallback: "serif", google: "wght@400;700;800" },
    { family: "Gowun Batang", fallback: "serif", google: "wght@400;700" },
    { family: "Hahmlet", fallback: "serif", google: "wght@300..800" },
  ],
  sans: [
    { family: "Noto Sans KR", fallback: "sans-serif", google: null },
    {
      family: "IBM Plex Sans KR",
      fallback: "sans-serif",
      google: "wght@300;400;500;600;700",
    },
    {
      family: "Nanum Gothic",
      fallback: "sans-serif",
      google: "wght@400;700;800",
    },
    { family: "Gowun Dodum", fallback: "sans-serif", google: "wght@400" },
  ],
  latin: [
    { family: "Cormorant Garamond", fallback: "serif", google: null },
    { family: "EB Garamond", fallback: "serif", google: "wght@400..800" },
    { family: "Playfair Display", fallback: "serif", google: "wght@400..900" },
    { family: "Cinzel", fallback: "serif", google: "wght@400..900" },
  ],
};

export type AboutSection = { title: string; body: string; note: string };

export type SiteContent = {
  brand: { name: string; tagline: string };
  nav: { corridor: string; themes: string; about: string; write: string };
  hero: {
    eyebrow: string;
    title: string;
    emphasis: string;
    body: string;
    button: string;
    noteTitle: string;
    noteBody: string;
    scrollCue: string;
    lobbyNumber: string;
    lobbyLabel: string;
  };
  stats: {
    eyebrow: string;
    intro: string;
    roomsLabel: string;
    roomsUnit: string;
    escapedLabel: string;
    escapedUnit: string;
    ratingLabel: string;
    ratingUnit: string;
  };
  invitation: { eyebrow: string; title: string; body: string; button: string };
  corridor: {
    eyebrow: string;
    title: string;
    subtitle: string;
    privateLabel: string;
    sampleNotice: string;
    bottomNote: string;
  };
  quote: { symbol: string; text: string; caption: string };
  footer: { tagline: string; copyright: string };
  about: {
    eyebrow: string;
    title: string;
    intro: string;
    sections: AboutSection[];
    exportNote: string;
  };
  layout: { order: SectionId[]; hidden: SectionId[] };
  design: {
    background: string;
    foreground: string;
    card: string;
    gold: string;
    muted: string;
    serifFont: string;
    sansFont: string;
    latinFont: string;
    heroImage: string;
    heroScale: number;
  };
};

export const DEFAULT_HERO_IMAGE =
  "/images/hero.webp";

export const defaultSiteContent: SiteContent = {
  brand: { name: "문틈", tagline: "MOONTUM HOTEL" },
  nav: {
    corridor: "기억의 복도",
    themes: "테마 찾기",
    about: "호텔 안내",
    write: "새로운 기억",
  },
  hero: {
    eyebrow: "A HOTEL FOR YOUR ESCAPE STORIES",
    title: "당신이 열었던 문,",
    emphasis: "그 너머의 이야기.",
    body: "꿈같았던 한 시간, 오래 간직하고 싶은 순간들.\n방탈출의 기억이 머무는 작은 호텔, 문틈입니다.",
    button: "나의 기억 체크인하기",
    noteTitle: "THE NIGHT IS YOURS",
    noteBody: "이곳의 밤은, 언제나 당신의 것.",
    scrollCue: "아래로, 기억의 복도",
    lobbyNumber: "01",
    lobbyLabel: "/ THE LOBBY",
  },
  stats: {
    eyebrow: "YOUR STAY, SO FAR",
    intro: "차곡차곡 쌓이는 나의 이야기",
    roomsLabel: "머문 객실",
    roomsUnit: "개의 기억",
    escapedLabel: "열어낸 마지막 문",
    escapedUnit: "번의 탈출",
    ratingLabel: "기억의 온도",
    ratingUnit: "평균 별점",
  },
  invitation: {
    eyebrow: "FIND THE NEXT DOOR",
    title: "기억의 시작, 테마를 찾아보세요.",
    body: "매장과 테마명을 검색하고, 선택한 방탈출로 일지를 준비하세요.",
    button: "방탈출 테마 찾기",
  },
  corridor: {
    eyebrow: "THE CORRIDOR OF MEMORIES",
    title: "기억의 복도",
    subtitle: "문을 두드리면, 그날로 돌아갑니다.",
    privateLabel: "PRIVATE COLLECTION",
    sampleNotice:
      "처음 오셨군요. 예시 객실을 둘러보거나, 나만의 첫 기억을 체크인해 보세요.",
    bottomNote: "하나의 문, 하나의 소중한 기억.",
  },
  quote: {
    symbol: "✦",
    text: "어떤 문은 탈출하기 위해 열고,\n어떤 문은 기억하기 위해 열어요.",
    caption: "EVERY ESCAPE LEAVES A STORY.",
  },
  footer: {
    tagline: "밤이 깊어도, 기억의 문은 열려 있습니다.",
    copyright: "MOONTUM",
  },
  about: {
    eyebrow: "A PLACE FOR YOUR MEMORIES",
    title: "기억은, 여기 머물러요.",
    intro:
      "문틈은 방탈출의 마지막 문이 열린 뒤에도\n그날의 이야기를 간직할 수 있는 작은 호텔입니다.",
    sections: [
      {
        title: "01 · 기억을 체크인하세요",
        body: "제목, 날짜, 장소, 별점과 감상을 남기면 나만의 객실 문이 만들어집니다. 문을 열어 일기를 읽고 언제든 수정할 수 있어요.",
        note: "",
      },
      {
        title: "02 · 나만의 개인 열쇠",
        body: "일기는 서버 데이터베이스에 보관되며, 이 브라우저에 저장된 무작위 개인 열쇠로 구분됩니다. 다른 방문자는 나의 일기를 볼 수 없어요.",
        note: "브라우저 데이터 삭제, 시크릿 모드 종료, 다른 기기·주소로 이동하면 개인 열쇠에 접근할 수 없습니다. 로그인 및 기기간 자동 동기화는 지원하지 않습니다. 중요한 기록은 아래에서 내려받아 보관하고, 새 기기나 주소에서는 '기록 가져오기'로 불러오세요.",
      },
      {
        title: "03 · 예시 객실은 가상의 이야기",
        body: "기록이 없을 때 보이는 객실들은 디자인을 둘러보기 위한 가상의 일기입니다. 첫 기록을 저장하면 나의 일기만 표시됩니다.",
        note: "",
      },
    ],
    exportNote:
      "가져오기는 이 브라우저의 개인 열쇠로 일기를 더합니다. 이미 있는 일기는 건너뜁니다.",
  },
  layout: { order: [...SECTION_IDS], hidden: [] },
  design: {
    background: "#111b1a",
    foreground: "#e8e5da",
    card: "#182421",
    gold: "#c1a475",
    muted: "#919b94",
    serifFont: "Noto Serif KR",
    sansFont: "Noto Sans KR",
    latinFont: "Cormorant Garamond",
    heroImage: DEFAULT_HERO_IMAGE,
    heroScale: 1,
  },
};

export const HERO_SCALE_MIN = 0.7;
export const HERO_SCALE_MAX = 1.6;
const MAX_TEXT_LENGTH = 2000;
const MAX_ABOUT_SECTIONS = 8;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;
// Root-relative paths or http(s) URLs without characters that could break out of CSS url("...").
const SAFE_IMAGE_URL = /^(\/(?!\/)|https?:\/\/)[^\s"'()\\<>]*$/i;

export function isSafeImageUrl(value: string) {
  return value === "" || SAFE_IMAGE_URL.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeStrings<T extends Record<string, string>>(
  base: T,
  raw: unknown
): T {
  const source = isRecord(raw) ? raw : {};
  const out = { ...base };
  for (const key of Object.keys(base) as (keyof T)[]) {
    const value = source[key as string];
    if (typeof value === "string")
      out[key] = value.slice(0, MAX_TEXT_LENGTH) as T[keyof T];
  }
  return out;
}

function sectionIds(raw: unknown): SectionId[] {
  if (!Array.isArray(raw)) return [];
  const valid = raw.filter((id): id is SectionId =>
    (SECTION_IDS as readonly unknown[]).includes(id)
  );
  return Array.from(new Set(valid));
}

function fontFamily(role: FontRole, raw: unknown, fallback: string) {
  return FONT_OPTIONS[role].some(option => option.family === raw)
    ? (raw as string)
    : fallback;
}

// Accepts anything (saved JSON, an imported file, a postMessage payload) and
// returns a complete SiteContent, falling back to defaults field by field.
export function normalizeSiteContent(raw: unknown): SiteContent {
  const source = isRecord(raw) ? raw : {};
  const d = defaultSiteContent;
  const layout = isRecord(source.layout) ? source.layout : {};
  const order = sectionIds(layout.order);
  const design = isRecord(source.design) ? source.design : {};
  const about = isRecord(source.about) ? source.about : {};
  const color = (
    key: "background" | "foreground" | "card" | "gold" | "muted"
  ) =>
    typeof design[key] === "string" && HEX_COLOR.test(design[key] as string)
      ? (design[key] as string).toLowerCase()
      : d.design[key];
  const heroImage =
    typeof design.heroImage === "string" && isSafeImageUrl(design.heroImage)
      ? design.heroImage
      : d.design.heroImage;
  const heroScale =
    typeof design.heroScale === "number" && Number.isFinite(design.heroScale)
      ? Math.min(HERO_SCALE_MAX, Math.max(HERO_SCALE_MIN, design.heroScale))
      : d.design.heroScale;
  const sections = Array.isArray(about.sections)
    ? about.sections
        .slice(0, MAX_ABOUT_SECTIONS)
        .map(section =>
          mergeStrings({ title: "", body: "", note: "" }, section)
        )
    : d.about.sections.map(section => ({ ...section }));

  return {
    brand: mergeStrings(d.brand, source.brand),
    nav: mergeStrings(d.nav, source.nav),
    hero: mergeStrings(d.hero, source.hero),
    stats: mergeStrings(d.stats, source.stats),
    invitation: mergeStrings(d.invitation, source.invitation),
    corridor: mergeStrings(d.corridor, source.corridor),
    quote: mergeStrings(d.quote, source.quote),
    footer: mergeStrings(d.footer, source.footer),
    about: {
      ...mergeStrings(
        {
          eyebrow: d.about.eyebrow,
          title: d.about.title,
          intro: d.about.intro,
          exportNote: d.about.exportNote,
        },
        about
      ),
      sections,
    },
    layout: {
      order: [...order, ...SECTION_IDS.filter(id => !order.includes(id))],
      hidden: sectionIds(layout.hidden),
    },
    design: {
      background: color("background"),
      foreground: color("foreground"),
      card: color("card"),
      gold: color("gold"),
      muted: color("muted"),
      serifFont: fontFamily("serif", design.serifFont, d.design.serifFont),
      sansFont: fontFamily("sans", design.sansFont, d.design.sansFont),
      latinFont: fontFamily("latin", design.latinFont, d.design.latinFont),
      heroImage,
      heroScale,
    },
  };
}
