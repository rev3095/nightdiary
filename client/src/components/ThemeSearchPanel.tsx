import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Banknote,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Store,
} from "lucide-react";
import { regions, type ThemeEntry, type ThemeSearchInput } from "@shared/theme";
import { trpc } from "@/lib/trpc";

const genreLabels: Record<NonNullable<ThemeEntry["genre"]>, string> = {
  fantasy: "판타지",
  mystery: "미스터리",
  horror: "호러",
  adventure: "어드벤처",
  emotion: "감성",
};

const sortOptions = [
  { value: "title", label: "가나다순" },
  { value: "newest", label: "최근 확인순" },
  { value: "duration", label: "플레이 시간순" },
] as const;

function formatPrice(price: number | null) {
  return price === null ? "가격 미확인" : `${price.toLocaleString("ko-KR")}원`;
}

function formatMinutes(minutes: number | null) {
  return minutes === null ? "시간 미확인" : `${minutes}분`;
}

function checkedLabel(checkedAt: string | null | undefined) {
  return checkedAt ? `최근 확인 ${checkedAt}` : "확인 일자 정보 없음";
}

export function ThemeSearchPanel({
  onSelect,
  compact = false,
}: {
  onSelect: (theme: ThemeEntry) => void;
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [region, setRegion] = useState<ThemeSearchInput["region"]>();
  const [sort, setSort] = useState<"title" | "newest" | "duration">("title");
  const [page, setPage] = useState(1);
  const limit = compact ? 6 : 12;

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const search = trpc.theme.search.useQuery(
    { query: debouncedQuery, region, sort, page, limit },
    {
      retry: 1,
      refetchOnWindowFocus: false,
    }
  );
  const stats = trpc.theme.stats.useQuery(undefined, {
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const result = search.data;
  const pageNumbers = useMemo(() => {
    const pages = result?.pages ?? 0;
    if (pages < 2) return [];
    const start = Math.max(1, Math.min(page - 2, pages - 4));
    const end = Math.min(pages, start + 4);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, [page, result?.pages]);

  const resetPageAnd = (action: () => void) => {
    action();
    setPage(1);
  };

  const isDebouncing = query.trim() !== debouncedQuery;
  const isWaiting =
    search.isLoading || (search.isFetching && !result) || isDebouncing;

  return (
    <section
      className={`theme-search-panel${compact ? " theme-search-panel--compact" : ""}`}
      aria-label="방탈출 테마 검색"
    >
      <div className="theme-search-panel__topline">
        <div>
          <span className="theme-search-panel__eyebrow">THEME FINDER</span>
          <h2>기록할 문을 찾아보세요.</h2>
        </div>
        <div className="theme-search-panel__stats" aria-live="polite">
          {stats.isLoading ? (
            <span className="theme-search-panel__stats-loading">
              <Loader2 size={13} className="spin" /> 카탈로그 확인 중
            </span>
          ) : stats.isError ? (
            <button type="button" onClick={() => stats.refetch()}>
              통계 다시 불러오기 <RefreshCw size={12} />
            </button>
          ) : stats.data ? (
            <>
              <span>
                <strong>{stats.data.total.toLocaleString("ko-KR")}</strong>개
                테마 ·{" "}
                <strong>{stats.data.stores.toLocaleString("ko-KR")}</strong>개
                매장 · <strong>{stats.data.regions.length}</strong>개 지역
              </span>
              <small>확인 지역: {stats.data.regions.join(" · ")}</small>
            </>
          ) : null}
        </div>
      </div>

      <p className="theme-search-panel__catalog-note">
        공식 매장 안내에서 확인한 초기 카탈로그입니다. 전체 전국 목록이나 빠방
        실시간 데이터가 아닙니다.
        <span>{checkedLabel(stats.data?.checkedAt)}</span>
      </p>
      <p className="theme-search-panel__scope-note">
        난이도·공포도·활동성·추천 정보는 현재 출처에서 확인하지 않아 표시하지
        않으며, 임의 점수도 만들지 않습니다.
      </p>

      <div className="theme-search-panel__controls">
        <label className="theme-search-panel__query">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">테마명 또는 매장명 검색</span>
          <input
            value={query}
            onChange={event => resetPageAnd(() => setQuery(event.target.value))}
            placeholder="테마명 또는 매장명으로 검색"
            maxLength={100}
            type="search"
          />
          {isDebouncing && (
            <Loader2 size={15} className="spin" aria-label="검색 준비 중" />
          )}
        </label>
        <label className="theme-search-panel__select">
          <span className="sr-only">지역 선택</span>
          <MapPin size={15} aria-hidden="true" />
          <select
            value={region ?? ""}
            onChange={event =>
              resetPageAnd(() =>
                setRegion(
                  event.target.value
                    ? (event.target.value as ThemeSearchInput["region"])
                    : undefined
                )
              )
            }
          >
            <option value="">전체 지역</option>
            {regions.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="theme-search-panel__select theme-search-panel__sort">
          <span className="sr-only">정렬 방식</span>
          <select
            value={sort}
            onChange={event =>
              resetPageAnd(() =>
                setSort(event.target.value as "title" | "newest" | "duration")
              )
            }
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="theme-search-panel__result-meta" aria-live="polite">
        {search.isError ? (
          "검색 결과를 불러오지 못했습니다."
        ) : result ? (
          <>
            {result.total.toLocaleString("ko-KR")}개의 테마
            {result.pages > 1 && ` · ${result.page} / ${result.pages} 페이지`}
          </>
        ) : (
          "검색 결과를 준비하고 있습니다."
        )}
      </div>

      {search.isError ? (
        <div
          className="theme-search-panel__state theme-search-panel__state--error"
          role="alert"
        >
          <p>테마 목록을 열지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
          <button type="button" onClick={() => search.refetch()}>
            <RefreshCw size={15} /> 다시 시도하기
          </button>
        </div>
      ) : isWaiting ? (
        <div
          className="theme-search-panel__skeletons"
          aria-label="테마 목록을 불러오는 중"
        >
          {Array.from({ length: compact ? 3 : 6 }, (_, index) => (
            <div className="theme-search-panel__skeleton" key={index} />
          ))}
        </div>
      ) : result?.items.length ? (
        <div className="theme-search-panel__grid">
          {result.items.map(theme => (
            <article className="theme-card" key={theme.id}>
              <div className="theme-card__heading">
                <div>
                  <span className="theme-card__store">
                    <Store size={13} aria-hidden="true" /> {theme.store}
                  </span>
                  <h3>{theme.title}</h3>
                </div>
                {theme.genre && (
                  <span className="theme-card__genre">
                    {genreLabels[theme.genre]}
                  </span>
                )}
              </div>
              <p className="theme-card__location">
                <MapPin size={13} aria-hidden="true" />
                {theme.region}
                {theme.district ? ` · ${theme.district}` : ""}
              </p>
              <dl className="theme-card__facts">
                <div>
                  <dt>
                    <Clock3 size={14} aria-hidden="true" /> 플레이
                  </dt>
                  <dd>{formatMinutes(theme.minutes)}</dd>
                </div>
                <div>
                  <dt>
                    <Banknote size={14} aria-hidden="true" /> 가격
                  </dt>
                  <dd>{formatPrice(theme.price)}</dd>
                </div>
              </dl>
              <div className="theme-card__actions">
                <a
                  href={theme.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  공식 안내 <ExternalLink size={13} aria-hidden="true" />
                </a>
                <button type="button" onClick={() => onSelect(theme)}>
                  이 테마로 기록 <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <p className="theme-card__checked">확인일 {theme.checkedAt}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="theme-search-panel__state theme-search-panel__state--empty">
          <Search size={24} aria-hidden="true" />
          <h3>일치하는 테마가 없어요.</h3>
          <p>
            검색어 또는 지역을 바꿔보시거나, 직접 제목을 입력해 기록을 시작할 수
            있어요.
          </p>
        </div>
      )}

      {result && result.pages > 1 && !search.isError && (
        <nav
          className="theme-search-panel__pagination"
          aria-label="테마 검색 결과 페이지"
        >
          <button
            type="button"
            disabled={page <= 1 || search.isFetching}
            onClick={() => setPage(current => Math.max(1, current - 1))}
            aria-label="이전 페이지"
          >
            <ChevronLeft size={17} />
          </button>
          {pageNumbers.map(number => (
            <button
              type="button"
              key={number}
              className={number === page ? "is-current" : ""}
              aria-label={`${number} 페이지`}
              aria-current={number === page ? "page" : undefined}
              onClick={() => setPage(number)}
              disabled={search.isFetching}
            >
              {number}
            </button>
          ))}
          <button
            type="button"
            disabled={page >= result.pages || search.isFetching}
            onClick={() =>
              setPage(current => Math.min(result.pages, current + 1))
            }
            aria-label="다음 페이지"
          >
            <ChevronRight size={17} />
          </button>
        </nav>
      )}

      <footer className="theme-search-panel__footer">
        <p>
          찾는 테마가 없나요? 제목을 직접 입력해 일기를 남길 수 있어요.{" "}
          <strong>임의의 테마 정보는 표시하지 않습니다.</strong>
        </p>
        {!compact && (
          <a href="/?write=1">
            테마 직접 입력 <ArrowRight size={14} aria-hidden="true" />
          </a>
        )}
      </footer>
    </section>
  );
}
