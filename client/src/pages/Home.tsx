import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChevronDown,
  DoorOpen,
  Download,
  KeyRound,
  Loader2,
  Moon,
  Plus,
  Search,
  Sparkles,
  Star,
  Trophy,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  MAX_IMPORT_DIARIES,
  parseDiaryExport,
  type DiaryEntry,
  type DiaryInput,
} from "@shared/diary";
import { trpc } from "@/lib/trpc";
import { sampleDiaries } from "@/lib/sampleDiaries";
import { DoorCard, NewDoorCard } from "@/components/DoorCard";
import { RoomModal } from "@/components/RoomModal";
import { DiaryForm } from "@/components/DiaryForm";
import { DiaryDetail } from "@/components/DiaryDetail";
import type { ThemeEntry } from "@shared/theme";
import type { SectionId } from "@shared/siteContent";
import { Lines, useSiteContent } from "@/contexts/SiteContentContext";
import { useLocation, useSearch } from "wouter";

const filters = [
  { id: "all", label: "모든 기억" },
  { id: "escaped", label: "탈출 성공" },
  { id: "failed", label: "탈출 실패" },
  { id: "favorite", label: "특별한 기억" },
] as const;
type Modal = "read" | "write" | "about" | null;

export default function Home() {
  const site = useSiteContent();
  const urlSearch = useSearch();
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(urlSearch);
  const requestedId = Number(params.get("theme"));
  const themeId =
    Number.isSafeInteger(requestedId) && requestedId > 0 ? requestedId : null;
  const [modal, setModal] = useState<Modal>(null);
  const [initialTheme, setInitialTheme] = useState<ThemeEntry | undefined>();
  const themeQuery = trpc.theme.get.useQuery(
    { id: themeId ?? 1 },
    { enabled: themeId !== null, retry: 1 }
  );
  useEffect(() => {
    if (themeId && themeQuery.data) {
      setInitialTheme(themeQuery.data);
      setEditing(undefined);
      setModal("write");
      setLocation("/", { replace: true });
    } else if (themeId && themeQuery.isError) {
      toast.error(
        "선택한 테마를 불러오지 못했습니다. 검색 페이지에서 다시 선택해 주세요."
      );
      setLocation("/", { replace: true });
    } else if (
      !themeId &&
      new URLSearchParams(urlSearch).get("write") === "1"
    ) {
      setModal("write");
      setLocation("/", { replace: true });
    }
  }, [themeId, themeQuery.data, themeQuery.isError, setLocation, urlSearch]);
  const [selected, setSelected] = useState<DiaryEntry | undefined>();
  const [editing, setEditing] = useState<DiaryEntry | undefined>();
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("latest");
  const utils = trpc.useUtils();
  const query = trpc.diary.list.useQuery(undefined, {
    retry: 1,
    refetchOnWindowFocus: false,
  });
  const entries: DiaryEntry[] = query.data ?? [];
  const samples = !query.isLoading && !query.isError && entries.length === 0;
  const collection = samples ? sampleDiaries : entries;
  const visible = useMemo(
    () =>
      collection
        .filter(entry => {
          const matches =
            filter === "all" ||
            (filter === "favorite" ? entry.favorite : entry.result === filter);
          const text =
            `${entry.title} ${entry.venue} ${entry.content}`.toLocaleLowerCase();
          return matches && text.includes(search.trim().toLocaleLowerCase());
        })
        .sort((a, b) =>
          sort === "rating"
            ? b.rating - a.rating || b.date.localeCompare(a.date)
            : b.date.localeCompare(a.date) || b.id - a.id
        ),
    [collection, filter, search, sort]
  );
  const escaped = entries.filter(entry => entry.result === "escaped").length;
  const average = entries.length
    ? (
        entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length
      ).toFixed(1)
    : "—";
  const create = trpc.diary.create.useMutation();
  const update = trpc.diary.update.useMutation();
  const remove = trpc.diary.delete.useMutation();
  const importer = trpc.diary.import.useMutation();
  const importInput = useRef<HTMLInputElement>(null);
  const busy =
    create.isPending ||
    update.isPending ||
    remove.isPending ||
    importer.isPending;
  const close = () => {
    if (!busy) {
      setModal(null);
      setSelected(undefined);
      setEditing(undefined);
      setInitialTheme(undefined);
    }
  };
  const writeNew = () => {
    setInitialTheme(undefined);
    setEditing(undefined);
    setSelected(undefined);
    setModal("write");
  };
  const save = async (data: DiaryInput) => {
    try {
      if (editing) await update.mutateAsync({ id: editing.id, data });
      else await create.mutateAsync(data);
      await utils.diary.list.invalidate();
      setModal(null);
      setEditing(undefined);
      setInitialTheme(undefined);
      setFilter("all");
      setSearch("");
      toast.success(
        editing
          ? "기억을 새롭게 다듬었습니다."
          : "새로운 기억이 체크인되었습니다."
      );
    } catch {
      toast.error("기억을 보관하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  };
  const deleteSelected = async () => {
    if (!selected || selected.sample) return;
    try {
      await remove.mutateAsync({ id: selected.id });
      await utils.diary.list.invalidate();
      setModal(null);
      setSelected(undefined);
      toast.success("일기가 삭제되었습니다.");
    } catch {
      toast.error("삭제하지 못했습니다. 다시 시도해 주세요.");
    }
  };
  const favoriteSelected = async () => {
    if (!selected || selected.sample) return;
    try {
      await update.mutateAsync({
        id: selected.id,
        data: { ...selected, favorite: !selected.favorite },
      });
      setSelected({ ...selected, favorite: !selected.favorite });
      await utils.diary.list.invalidate();
      toast.success(
        selected.favorite
          ? "특별한 기억에서 해제했습니다."
          : "특별한 기억으로 보관했습니다."
      );
    } catch {
      toast.error("변경하지 못했습니다. 다시 시도해 주세요.");
    }
  };
  const importEntries = async (file: File | undefined) => {
    if (!file) return;
    let parsed: ReturnType<typeof parseDiaryExport>;
    try {
      parsed = parseDiaryExport(JSON.parse(await file.text()));
    } catch {
      toast.error(
        "기록 파일을 읽지 못했습니다. 내려받은 JSON 파일을 선택해 주세요."
      );
      return;
    }
    if (!parsed.entries.length) {
      toast.error("이 파일에서 가져올 수 있는 일기를 찾지 못했습니다.");
      return;
    }
    if (parsed.entries.length > MAX_IMPORT_DIARIES) {
      toast.error(
        `한 번에 ${MAX_IMPORT_DIARIES}개까지 가져올 수 있습니다. 파일을 나눠 주세요.`
      );
      return;
    }
    try {
      const result = await importer.mutateAsync({ entries: parsed.entries });
      await utils.diary.list.invalidate();
      const notes = [
        result.skipped && `이미 있는 ${result.skipped}개는 건너뜀`,
        parsed.invalid && `형식이 맞지 않는 ${parsed.invalid}개 제외`,
      ].filter(Boolean);
      toast.success(
        `${result.added}개의 기억을 가져왔습니다.${notes.length ? ` (${notes.join(", ")})` : ""}`
      );
    } catch {
      toast.error("기록을 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  };
  const exportEntries = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            hotel: "문틈",
            exportedAt: new Date().toISOString(),
            diaries: entries,
          },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "moontum-diaries.json";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("나의 기록을 내려받았습니다.");
  };

  const sections: Record<SectionId, ReactNode> = {
    hero: (
      <section key="hero" className="hotel-hero" aria-labelledby="hero-title">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-grain" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span /> {site.hero.eyebrow}
            </div>
            <h1 id="hero-title">
              <Lines text={site.hero.title} />
              <br />
              <em>
                <Lines text={site.hero.emphasis} />
              </em>
            </h1>
            <p>
              <Lines text={site.hero.body} />
            </p>
            <button className="hero-button" onClick={writeNew}>
              <KeyRound size={17} /> {site.hero.button}
              <ArrowRight size={17} />
            </button>
          </div>
          <div className="hero-note">
            <span className="hero-star">✧</span>
            <span>
              {site.hero.noteTitle}
              <small>{site.hero.noteBody}</small>
            </span>
          </div>
          <a href="#corridor" className="scroll-cue">
            {site.hero.scrollCue}
            <ArrowDown size={12} />
          </a>
          <span className="lobby-number">
            {site.hero.lobbyNumber} <span>{site.hero.lobbyLabel}</span>
          </span>
        </div>
      </section>
    ),
    stats: (
      <section
        key="stats"
        className="hotel-stats"
        aria-label="나의 방탈출 기록 요약"
      >
        <div className="stats-inner">
          <div className="stats-intro">
            <span className="tiny-eyebrow">{site.stats.eyebrow}</span>
            <span>{site.stats.intro}</span>
          </div>
          <div className="stat">
            <DoorOpen size={19} strokeWidth={1.3} />
            <span>
              {site.stats.roomsLabel}
              <strong>
                {String(entries.length).padStart(2, "0")}
                <small>{site.stats.roomsUnit}</small>
              </strong>
            </span>
          </div>
          <div className="stat">
            <Trophy size={19} strokeWidth={1.3} />
            <span>
              {site.stats.escapedLabel}
              <strong>
                {String(escaped).padStart(2, "0")}
                <small>{site.stats.escapedUnit}</small>
              </strong>
            </span>
          </div>
          <div className="stat">
            <Star size={19} strokeWidth={1.3} />
            <span>
              {site.stats.ratingLabel}
              <strong>
                {average}
                <small>{site.stats.ratingUnit}</small>
              </strong>
            </span>
          </div>
        </div>
      </section>
    ),
    invitation: (
      <section key="invitation" className="catalog-invitation section-inner">
        <div>
          <span className="tiny-eyebrow">{site.invitation.eyebrow}</span>
          <h2>{site.invitation.title}</h2>
          <p>
            <Lines text={site.invitation.body} />
          </p>
        </div>
        <a className="button-gold" href="/themes">
          <Search size={16} /> {site.invitation.button} <ArrowRight size={16} />
        </a>
      </section>
    ),
    corridor: (
      <section
        key="corridor"
        className="corridor section-inner"
        id="corridor"
        aria-labelledby="corridor-title"
      >
        <div className="corridor-heading">
          <div>
            <div className="tiny-eyebrow">{site.corridor.eyebrow}</div>
            <h2 id="corridor-title">
              {site.corridor.title}
              <span>{site.corridor.subtitle}</span>
            </h2>
          </div>
          <div className="private-label">
            <span className="live-dot" /> {site.corridor.privateLabel}
          </div>
        </div>
        <div className="corridor-controls">
          <div className="filter-tabs" aria-label="기억 필터">
            {filters.map(item => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={filter === item.id ? "selected" : ""}
                aria-pressed={filter === item.id}
              >
                {item.id === "favorite" && <Star size={13} />}
                {item.label}
                {item.id === "all" && <span>{collection.length}</span>}
              </button>
            ))}
          </div>
          <div className="collection-tools">
            <label className="search-box">
              <Search size={16} />
              <input
                type="search"
                aria-label="일기 검색"
                placeholder="기억을 찾아보세요"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>
            <label className="sort-box">
              <select
                aria-label="일기 정렬"
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option value="latest">최근 기억순</option>
                <option value="rating">높은 별점순</option>
              </select>
              <ChevronDown size={13} />
            </label>
          </div>
        </div>
        {samples && (
          <div className="sample-strip">
            <Sparkles size={14} />
            <span>{site.corridor.sampleNotice}</span>
            <span className="sample-chip">예시 일기</span>
          </div>
        )}
        {query.isLoading ? (
          <div className="collection-loading">
            <Loader2 className="spin" size={22} />
            <p>기억의 복도에 불을 켜고 있어요.</p>
          </div>
        ) : query.isError ? (
          <div className="collection-error">
            <KeyRound size={30} />
            <h3>객실 열쇠를 확인하지 못했어요.</h3>
            <p>인터넷 연결과 브라우저 저장소 허용 여부를 확인해 주세요.</p>
            <button className="button-gold" onClick={() => query.refetch()}>
              다시 문 두드리기
            </button>
          </div>
        ) : (
          <>
            <div className="room-grid">
              {visible.map(entry => (
                <DoorCard
                  key={entry.id}
                  entry={entry}
                  number={entry.sample ? Math.abs(entry.id) : 100 + entry.id}
                  onOpen={() => {
                    setSelected(entry);
                    setModal("read");
                  }}
                />
              ))}
              <NewDoorCard onOpen={writeNew} />
            </div>
            {visible.length === 0 && (
              <div className="empty-memory">
                <BookOpen size={25} strokeWidth={1} />
                <h3>
                  {search
                    ? "아직 이 이름의 기억은 없어요."
                    : "이 복도는 아직 비어 있어요."}
                </h3>
                <p>
                  {search
                    ? "다른 제목이나 장소로 찾아보세요."
                    : "새로운 이야기를 기록하거나 다른 복도를 둘러보세요."}
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                >
                  모든 기억 보기
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </>
        )}
        <div className="corridor-bottom">
          <span>
            <KeyRound size={13} /> {site.corridor.bottomNote}
          </span>
          <span>
            {samples
              ? "예시 객실 3개 · 나의 기록은 아직 0개"
              : `${entries.length}개의 이야기가 이곳에 머물고 있어요`}
          </span>
        </div>
      </section>
    ),
    quote: (
      <section key="quote" className="hotel-quote section-inner">
        <span>{site.quote.symbol}</span>
        <blockquote>
          <Lines text={site.quote.text} />
        </blockquote>
        <p>{site.quote.caption}</p>
      </section>
    ),
  };

  return (
    <div className="hotel-app">
      <header className="hotel-header">
        <div className="header-inner">
          <a className="brand" href="/" aria-label={`${site.brand.name} 로비`}>
            <span className="brand-symbol">
              <Moon size={15} strokeWidth={1} />
              <span />
            </span>
            <span className="brand-name">
              {site.brand.name}
              <small>{site.brand.tagline}</small>
            </span>
          </a>
          <nav className="main-nav" aria-label="주 메뉴">
            <a href="#corridor" className="nav-current">
              {site.nav.corridor}
            </a>
            <a href="/themes">{site.nav.themes}</a>
            <button onClick={() => setModal("about")}>{site.nav.about}</button>
          </nav>
          <button className="header-write" onClick={writeNew}>
            <Plus size={16} />
            <span>{site.nav.write}</span>
            <span className="header-write-line" />
            <KeyRound size={16} />
          </button>
        </div>
      </header>
      <main>
        {site.layout.order
          .filter(id => !site.layout.hidden.includes(id))
          .map(id => sections[id])}
      </main>
      <footer className="hotel-footer">
        <div className="section-inner footer-inner">
          <div className="footer-brand">
            {site.brand.name} <span>{site.brand.tagline}</span>
          </div>
          <p>{site.footer.tagline}</p>
          <span>
            © {new Date().getFullYear()} {site.footer.copyright}
          </span>
        </div>
      </footer>
      {modal === "write" && (
        <RoomModal
          key={
            editing
              ? `edit-${editing.id}`
              : initialTheme
                ? `theme-${initialTheme.id}`
                : "new"
          }
          label={editing ? "방탈출 일기 수정" : "새 방탈출 일기 작성"}
          onClose={close}
        >
          <DiaryForm
            entry={editing}
            initialTheme={initialTheme}
            saving={busy}
            onSave={save}
            onCancel={close}
          />
        </RoomModal>
      )}
      {modal === "read" && selected && (
        <RoomModal label={`${selected.title} 일기`} wide onClose={close}>
          <DiaryDetail
            entry={selected}
            busy={busy}
            onEdit={() => {
              setEditing(selected);
              setModal("write");
            }}
            onDelete={deleteSelected}
            onFavorite={favoriteSelected}
            onNew={writeNew}
            onClose={close}
          />
        </RoomModal>
      )}
      {modal === "about" && (
        <RoomModal label="문틈 호텔 안내" onClose={close}>
          <div className="about-room">
            <span className="about-icon">
              <KeyRound size={36} strokeWidth={1} />
            </span>
            <div className="modal-eyebrow">{site.about.eyebrow}</div>
            <h2>{site.about.title}</h2>
            <p className="modal-intro">
              <Lines text={site.about.intro} />
            </p>
            {site.about.sections.map((section, index) => (
              <div className="about-section" key={index}>
                <h3>{section.title}</h3>
                <p>
                  <Lines text={section.body} />
                </p>
                {section.note && (
                  <p className="about-warning">
                    <Lines text={section.note} />
                  </p>
                )}
              </div>
            ))}
            <button
              className="button-gold export-button"
              disabled={!entries.length || query.isLoading || query.isError}
              onClick={exportEntries}
            >
              <Download size={17} /> 나의 기록 내려받기 <span>JSON</span>
            </button>
            <button
              className="import-button"
              disabled={busy || query.isLoading || query.isError}
              onClick={() => importInput.current?.click()}
            >
              {importer.isPending ? (
                <Loader2 size={17} className="spin" />
              ) : (
                <Upload size={17} />
              )}
              기록 가져오기 <span>JSON</span>
            </button>
            <input
              ref={importInput}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={event => {
                void importEntries(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <p className="privacy-note">{site.about.exportNote}</p>
          </div>
        </RoomModal>
      )}
    </div>
  );
}
