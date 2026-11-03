import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  DEFAULT_HERO_IMAGE,
  FONT_OPTIONS,
  HERO_SCALE_MAX,
  HERO_SCALE_MIN,
  SECTION_LABELS,
  defaultSiteContent,
  isSafeImageUrl,
  normalizeSiteContent,
  type FontRole,
  type SiteContent,
} from "@shared/siteContent";
import {
  EDITOR_DRAFT_MESSAGE,
  EDITOR_READY_MESSAGE,
} from "@/contexts/SiteContentContext";
import savedContent from "@/content/site.json";
import "@/styles/editor.css";

const CONTENT_ENDPOINT = "/__site-editor/content";

type TextGroup =
  | "brand"
  | "nav"
  | "hero"
  | "stats"
  | "invitation"
  | "corridor"
  | "quote"
  | "footer"
  | "about";
type TextField = { key: string; label: string; multiline?: boolean };

const TEXT_GROUPS: { group: TextGroup; title: string; fields: TextField[] }[] =
  [
    {
      group: "brand",
      title: "브랜드",
      fields: [
        { key: "name", label: "이름" },
        { key: "tagline", label: "영문 표기" },
      ],
    },
    {
      group: "nav",
      title: "상단 메뉴",
      fields: [
        { key: "corridor", label: "기억의 복도 메뉴" },
        { key: "themes", label: "테마 찾기 메뉴" },
        { key: "about", label: "호텔 안내 메뉴" },
        { key: "write", label: "새 일기 버튼" },
      ],
    },
    {
      group: "hero",
      title: SECTION_LABELS.hero,
      fields: [
        { key: "eyebrow", label: "작은 머리글" },
        { key: "title", label: "큰 제목 1줄" },
        { key: "emphasis", label: "큰 제목 강조줄" },
        { key: "body", label: "소개 문장", multiline: true },
        { key: "button", label: "버튼" },
        { key: "noteTitle", label: "오른쪽 메모 제목" },
        { key: "noteBody", label: "오른쪽 메모 내용" },
        { key: "scrollCue", label: "스크롤 안내" },
        { key: "lobbyNumber", label: "층 번호" },
        { key: "lobbyLabel", label: "층 이름" },
      ],
    },
    {
      group: "stats",
      title: SECTION_LABELS.stats,
      fields: [
        { key: "eyebrow", label: "작은 머리글" },
        { key: "intro", label: "소개" },
        { key: "roomsLabel", label: "일기 수 제목" },
        { key: "roomsUnit", label: "일기 수 단위" },
        { key: "escapedLabel", label: "탈출 수 제목" },
        { key: "escapedUnit", label: "탈출 수 단위" },
        { key: "ratingLabel", label: "별점 제목" },
        { key: "ratingUnit", label: "별점 단위" },
      ],
    },
    {
      group: "invitation",
      title: SECTION_LABELS.invitation,
      fields: [
        { key: "eyebrow", label: "작은 머리글" },
        { key: "title", label: "제목" },
        { key: "body", label: "설명", multiline: true },
        { key: "button", label: "버튼" },
      ],
    },
    {
      group: "corridor",
      title: SECTION_LABELS.corridor,
      fields: [
        { key: "eyebrow", label: "작은 머리글" },
        { key: "title", label: "제목" },
        { key: "subtitle", label: "부제" },
        { key: "privateLabel", label: "오른쪽 표시" },
        { key: "sampleNotice", label: "예시 일기 안내", multiline: true },
        { key: "bottomNote", label: "아래쪽 문구" },
      ],
    },
    {
      group: "quote",
      title: SECTION_LABELS.quote,
      fields: [
        { key: "symbol", label: "장식 기호" },
        { key: "text", label: "인용문", multiline: true },
        { key: "caption", label: "아래 영문" },
      ],
    },
    {
      group: "footer",
      title: "바닥글",
      fields: [
        { key: "tagline", label: "문구" },
        { key: "copyright", label: "저작권 이름" },
      ],
    },
    {
      group: "about",
      title: "호텔 안내 창",
      fields: [
        { key: "eyebrow", label: "작은 머리글" },
        { key: "title", label: "제목" },
        { key: "intro", label: "소개", multiline: true },
        { key: "exportNote", label: "내려받기 안내", multiline: true },
      ],
    },
  ];

const COLOR_FIELDS: {
  key: "background" | "foreground" | "card" | "gold" | "muted";
  label: string;
}[] = [
  { key: "background", label: "배경" },
  { key: "card", label: "카드·창 배경" },
  { key: "foreground", label: "기본 글자" },
  { key: "muted", label: "보조 글자" },
  { key: "gold", label: "포인트 (금색)" },
];

const FONT_FIELDS: {
  role: FontRole;
  key: "serifFont" | "sansFont" | "latinFont";
  label: string;
}[] = [
  { role: "serif", key: "serifFont", label: "제목 글꼴 (한글 명조)" },
  { role: "sans", key: "sansFont", label: "본문 글꼴 (한글 고딕)" },
  { role: "latin", key: "latinFont", label: "영문 장식 글꼴" },
];

type Tab = "text" | "layout" | "design";
const TABS: { id: Tab; label: string }[] = [
  { id: "text", label: "문구" },
  { id: "layout", label: "레이아웃" },
  { id: "design", label: "디자인" },
];

const PREVIEW_PAGES = [
  { path: "/", label: "메인" },
  { path: "/themes", label: "테마 찾기" },
];

function clone(content: SiteContent): SiteContent {
  return structuredClone(content);
}

export default function SiteEditor() {
  const [saved, setSaved] = useState(() => normalizeSiteContent(savedContent));
  const [draft, setDraft] = useState(() => normalizeSiteContent(savedContent));
  const [tab, setTab] = useState<Tab>("text");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [page, setPage] = useState("/");
  const [saving, setSaving] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const importInput = useRef<HTMLInputElement>(null);

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(saved),
    [draft, saved]
  );

  // Pick up the file as it is on disk; the bundled copy may predate the last save.
  useEffect(() => {
    fetch(CONTENT_ENDPOINT)
      .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((content: unknown) => {
        const fresh = normalizeSiteContent(content);
        setSaved(fresh);
        setDraft(fresh);
      })
      .catch(() =>
        toast.error(
          "저장된 설정을 불러오지 못했습니다. pnpm dev로 실행 중인지 확인해 주세요."
        )
      );
  }, []);

  const postDraft = useCallback(() => {
    frame.current?.contentWindow?.postMessage(
      { type: EDITOR_DRAFT_MESSAGE, content: draft },
      window.location.origin
    );
  }, [draft]);

  useEffect(postDraft, [postDraft]);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === EDITOR_READY_MESSAGE) postDraft();
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [postDraft]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (change: (next: SiteContent) => void) =>
    setDraft(current => {
      const next = clone(current);
      change(next);
      return next;
    });

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch(CONTENT_ENDPOINT, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-site-editor": "1" },
        body: JSON.stringify(draft),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
      const content = normalizeSiteContent(body);
      setSaved(content);
      setDraft(content);
      toast.success("client/src/content/site.json에 저장했습니다.");
    } catch (error) {
      toast.error(
        `저장하지 못했습니다: ${error instanceof Error ? error.message : error}`
      );
    } finally {
      setSaving(false);
    }
  }, [draft]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault();
        if (!saving) void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save, saving]);

  const exportJson = () => {
    const blob = new Blob([`${JSON.stringify(draft, null, 2)}\n`], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "moontum-site.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      setDraft(normalizeSiteContent(JSON.parse(await file.text())));
      toast.success("파일을 불러왔습니다. 확인 후 저장하세요.");
    } catch {
      toast.error("JSON 파일을 읽지 못했습니다.");
    }
  };

  const resetToDefaults = () => {
    if (window.confirm("모든 문구·레이아웃·디자인을 처음 값으로 되돌릴까요?"))
      setDraft(clone(defaultSiteContent));
  };

  const textValue = (group: TextGroup, key: string) =>
    (draft[group] as unknown as Record<string, string>)[key] ?? "";
  const setTextValue = (group: TextGroup, key: string, value: string) =>
    update(next => {
      (next[group] as unknown as Record<string, string>)[key] = value;
    });

  const moveSection = (index: number, offset: number) =>
    update(next => {
      const order = next.layout.order;
      const target = index + offset;
      if (target < 0 || target >= order.length) return;
      [order[index], order[target]] = [order[target], order[index]];
    });

  return (
    <div className="site-editor">
      <header className="editor-bar">
        <div className="editor-title">
          <strong>문틈 편집기</strong>
          <span className={dirty ? "editor-status dirty" : "editor-status"}>
            {dirty ? "저장하지 않은 변경 있음" : "저장됨"}
          </span>
        </div>
        <div className="editor-preview-controls">
          <div
            className="editor-segment"
            role="group"
            aria-label="미리볼 페이지"
          >
            {PREVIEW_PAGES.map(item => (
              <button
                key={item.path}
                className={page === item.path ? "active" : ""}
                aria-pressed={page === item.path}
                onClick={() => setPage(item.path)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="editor-segment" role="group" aria-label="화면 크기">
            <button
              className={device === "desktop" ? "active" : ""}
              aria-pressed={device === "desktop"}
              aria-label="데스크톱"
              onClick={() => setDevice("desktop")}
            >
              <Monitor size={15} />
            </button>
            <button
              className={device === "mobile" ? "active" : ""}
              aria-pressed={device === "mobile"}
              aria-label="모바일"
              onClick={() => setDevice("mobile")}
            >
              <Smartphone size={15} />
            </button>
          </div>
        </div>
        <div className="editor-actions">
          <button onClick={() => importInput.current?.click()}>
            <Upload size={14} /> 가져오기
          </button>
          <input
            ref={importInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={event => {
              void importJson(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <button onClick={exportJson}>
            <Download size={14} /> 내보내기
          </button>
          <button disabled={!dirty} onClick={() => setDraft(clone(saved))}>
            <RotateCcw size={14} /> 저장본으로
          </button>
          <button
            className="editor-save"
            disabled={!dirty || saving}
            onClick={() => void save()}
          >
            {saving ? (
              <Loader2 size={14} className="spin" />
            ) : (
              <Save size={14} />
            )}
            저장
          </button>
        </div>
      </header>

      <div className="editor-body">
        <aside className="editor-panel">
          <nav className="editor-tabs" role="tablist">
            {TABS.map(item => (
              <button
                key={item.id}
                role="tab"
                aria-selected={tab === item.id}
                className={tab === item.id ? "active" : ""}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="editor-scroll">
            {tab === "text" && (
              <>
                <p className="editor-hint">
                  여러 줄 입력칸에서 줄을 바꾸면 화면에서도 줄이 바뀝니다.
                </p>
                {TEXT_GROUPS.map(({ group, title, fields }) => (
                  <details
                    key={group}
                    className="editor-group"
                    open={group === "hero"}
                  >
                    <summary>{title}</summary>
                    {fields.map(field => (
                      <label key={field.key} className="editor-field">
                        <span>{field.label}</span>
                        {field.multiline ? (
                          <textarea
                            rows={3}
                            value={textValue(group, field.key)}
                            onChange={event =>
                              setTextValue(group, field.key, event.target.value)
                            }
                          />
                        ) : (
                          <input
                            value={textValue(group, field.key)}
                            onChange={event =>
                              setTextValue(group, field.key, event.target.value)
                            }
                          />
                        )}
                      </label>
                    ))}
                    {group === "about" && (
                      <div className="editor-list">
                        {draft.about.sections.map((section, index) => (
                          <div key={index} className="editor-list-item">
                            <div className="editor-list-head">
                              <span>안내 항목 {index + 1}</span>
                              <button
                                aria-label={`안내 항목 ${index + 1} 삭제`}
                                onClick={() =>
                                  update(next => {
                                    next.about.sections.splice(index, 1);
                                  })
                                }
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                            {(
                              [
                                ["title", "제목", false],
                                ["body", "내용", true],
                                ["note", "주의 문구 (비우면 숨김)", true],
                              ] as const
                            ).map(([key, label, multiline]) => (
                              <label key={key} className="editor-field">
                                <span>{label}</span>
                                {multiline ? (
                                  <textarea
                                    rows={3}
                                    value={section[key]}
                                    onChange={event =>
                                      update(next => {
                                        next.about.sections[index][key] =
                                          event.target.value;
                                      })
                                    }
                                  />
                                ) : (
                                  <input
                                    value={section[key]}
                                    onChange={event =>
                                      update(next => {
                                        next.about.sections[index][key] =
                                          event.target.value;
                                      })
                                    }
                                  />
                                )}
                              </label>
                            ))}
                          </div>
                        ))}
                        {draft.about.sections.length < 8 && (
                          <button
                            className="editor-add"
                            onClick={() =>
                              update(next => {
                                next.about.sections.push({
                                  title: `0${next.about.sections.length + 1} · 새 안내`,
                                  body: "",
                                  note: "",
                                });
                              })
                            }
                          >
                            <Plus size={14} /> 안내 항목 추가
                          </button>
                        )}
                      </div>
                    )}
                  </details>
                ))}
              </>
            )}

            {tab === "layout" && (
              <>
                <p className="editor-hint">
                  메인 화면의 섹션 순서를 바꾸거나 숨길 수 있습니다. 상단 메뉴와
                  바닥글은 항상 표시됩니다.
                </p>
                <ol className="editor-sections">
                  {draft.layout.order.map((id, index) => {
                    const hidden = draft.layout.hidden.includes(id);
                    return (
                      <li key={id} className={hidden ? "hidden-section" : ""}>
                        <span className="editor-section-index">
                          {index + 1}
                        </span>
                        <span className="editor-section-name">
                          {SECTION_LABELS[id]}
                        </span>
                        <button
                          aria-label="위로"
                          disabled={index === 0}
                          onClick={() => moveSection(index, -1)}
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          aria-label="아래로"
                          disabled={index === draft.layout.order.length - 1}
                          onClick={() => moveSection(index, 1)}
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          aria-label={hidden ? "보이기" : "숨기기"}
                          aria-pressed={!hidden}
                          onClick={() =>
                            update(next => {
                              next.layout.hidden = hidden
                                ? next.layout.hidden.filter(item => item !== id)
                                : [...next.layout.hidden, id];
                            })
                          }
                        >
                          {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {draft.layout.hidden.includes("corridor") && (
                  <p className="editor-warning">
                    기억의 복도를 숨기면 방문자가 일기 목록을 볼 수 없습니다.
                  </p>
                )}
              </>
            )}

            {tab === "design" && (
              <>
                <section className="editor-group-static">
                  <h3>색상</h3>
                  {COLOR_FIELDS.map(({ key, label }) => (
                    <div key={key} className="editor-color">
                      <input
                        type="color"
                        aria-label={label}
                        value={
                          /^#[0-9a-f]{6}$/i.test(draft.design[key])
                            ? draft.design[key]
                            : saved.design[key]
                        }
                        onChange={event =>
                          update(next => {
                            next.design[key] = event.target.value;
                          })
                        }
                      />
                      <span>{label}</span>
                      <input
                        className="editor-hex"
                        aria-label={`${label} 색상 코드`}
                        value={draft.design[key]}
                        onChange={event =>
                          update(next => {
                            next.design[key] = event.target.value.trim();
                          })
                        }
                      />
                      <button
                        aria-label={`${label} 처음 값으로`}
                        disabled={
                          draft.design[key] === defaultSiteContent.design[key]
                        }
                        onClick={() =>
                          update(next => {
                            next.design[key] = defaultSiteContent.design[key];
                          })
                        }
                      >
                        <RotateCcw size={13} />
                      </button>
                    </div>
                  ))}
                  <p className="editor-hint">
                    포인트 색을 바꾸면 사이트의 금색 계열 색이 모두 같은 밝기
                    차이를 유지하며 함께 바뀝니다. 객실 문 색상은 따로 정해져
                    있어 바뀌지 않습니다.
                  </p>
                </section>

                <section className="editor-group-static">
                  <h3>글꼴</h3>
                  {FONT_FIELDS.map(({ role, key, label }) => (
                    <label key={key} className="editor-field">
                      <span>{label}</span>
                      <select
                        value={draft.design[key]}
                        onChange={event =>
                          update(next => {
                            next.design[key] = event.target.value;
                          })
                        }
                      >
                        {FONT_OPTIONS[role].map(option => (
                          <option key={option.family} value={option.family}>
                            {option.family}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </section>

                <section className="editor-group-static">
                  <h3>첫 화면 이미지</h3>
                  <label className="editor-field">
                    <span>이미지 주소</span>
                    <input
                      value={draft.design.heroImage}
                      placeholder="비우면 이미지 없이 표시"
                      onChange={event =>
                        update(next => {
                          next.design.heroImage = event.target.value.trim();
                        })
                      }
                    />
                  </label>
                  {!isSafeImageUrl(draft.design.heroImage) && (
                    <p className="editor-warning">
                      /로 시작하는 경로나 http(s) 주소만 쓸 수 있습니다. 따옴표,
                      괄호, 공백은 넣을 수 없습니다.
                    </p>
                  )}
                  <p className="editor-hint">
                    client/public 폴더에 이미지를 넣고 /파일이름.jpg 처럼 적으면
                    됩니다. 기본 이미지는 {DEFAULT_HERO_IMAGE} 입니다.
                  </p>
                  <label className="editor-field">
                    <span>
                      높이 {Math.round(draft.design.heroScale * 100)}%
                    </span>
                    <input
                      type="range"
                      min={HERO_SCALE_MIN}
                      max={HERO_SCALE_MAX}
                      step={0.05}
                      value={draft.design.heroScale}
                      onChange={event =>
                        update(next => {
                          next.design.heroScale = Number(event.target.value);
                        })
                      }
                    />
                  </label>
                </section>
              </>
            )}
          </div>

          <footer className="editor-panel-foot">
            <button onClick={resetToDefaults}>전체 처음 값으로</button>
            <span>Ctrl+S 저장</span>
          </footer>
        </aside>

        <main className="editor-preview">
          <div className={`editor-frame ${device}`}>
            <iframe
              ref={frame}
              key={page}
              title="사이트 미리보기"
              src={page}
              onLoad={postDraft}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
