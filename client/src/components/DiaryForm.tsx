import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  KeyRound,
  Loader2,
  Search,
  Star,
} from "lucide-react";
import {
  diaryInputSchema,
  genres,
  type DiaryEntry,
  type DiaryInput,
} from "@shared/diary";
import { themeVenue, type ThemeEntry } from "@shared/theme";
import { ThemeSearchPanel } from "./ThemeSearchPanel";

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function DiaryForm({
  entry,
  initialTheme,
  saving,
  onSave,
  onCancel,
}: {
  entry?: DiaryEntry;
  initialTheme?: ThemeEntry;
  saving: boolean;
  onSave: (data: DiaryInput) => void;
  onCancel: () => void;
}) {
  const [data, setData] = useState<DiaryInput>(
    entry ?? {
      themeId: initialTheme?.id ?? null,
      title: initialTheme?.title ?? "",
      date: today(),
      venue: initialTheme ? themeVenue(initialTheme) : "",
      rating: 5,
      content: "",
      result: "escaped",
      genre: initialTheme?.genre ?? "fantasy",
      people: 2,
      minutes: initialTheme?.minutes ?? 60,
      favorite: false,
      color: "teal",
    }
  );
  const [showSearch, setShowSearch] = useState(!entry && !initialTheme);
  const [pickedTheme, setPickedTheme] = useState<ThemeEntry | undefined>(
    initialTheme
  );
  const [error, setError] = useState("");
  const change = <K extends keyof DiaryInput>(key: K, value: DiaryInput[K]) =>
    setData(prev => ({ ...prev, [key]: value }));
  const pickTheme = (theme: ThemeEntry) => {
    setPickedTheme(theme);
    setData(prev => ({
      ...prev,
      themeId: theme.id,
      title: prev.title || theme.title,
      venue: themeVenue(theme),
      genre: theme.genre ?? prev.genre,
      minutes: theme.minutes ?? prev.minutes,
    }));
    setShowSearch(false);
  };
  const useManual = () => {
    setPickedTheme(undefined);
    change("themeId", null);
    setShowSearch(false);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = diaryInputSchema.safeParse(data);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError("");
    onSave(parsed.data);
  };
  return (
    <div className="form-room">
      <div className="modal-eyebrow">
        <KeyRound size={15} />{" "}
        {entry ? "REVISIT YOUR MEMORY" : "CHECK IN A NEW MEMORY"}
      </div>
      <h2>{entry ? "기억을 다시 다듬어요." : "오늘의 이야기는 어떤가요?"}</h2>
      <p className="modal-intro">
        문이 닫힌 뒤에도 남아 있는 순간들을, 이곳에 놓아두세요.
      </p>
      <section className="diary-theme-picker" aria-label="방탈출 테마 선택">
        <div className="diary-theme-picker-head">
          <strong>
            <Search size={15} /> 방탈출 테마 찾기
          </strong>
          <button
            type="button"
            disabled={saving}
            className="button-quiet"
            onClick={() => setShowSearch(v => !v)}
          >
            {showSearch ? "검색 접기" : "테마 검색 / 변경"}
          </button>
        </div>
        {data.themeId && (
          <div className="diary-picked-theme">
            <Check size={17} />
            <div>
              <strong>{pickedTheme?.title ?? "카탈로그에 연결된 테마"}</strong>
              <p>{pickedTheme?.store ?? data.venue}</p>
            </div>
            <button
              type="button"
              disabled={saving}
              className="button-quiet"
              onClick={useManual}
            >
              연결 해제
            </button>
          </div>
        )}
        {showSearch && !saving && (
          <ThemeSearchPanel compact onSelect={pickTheme} />
        )}
        {showSearch && (
          <button
            type="button"
            disabled={saving}
            className="button-quiet diary-manual-entry"
            onClick={useManual}
          >
            찾는 테마가 없나요? 직접 입력하기 <ArrowRight size={13} />
          </button>
        )}
      </section>
      <form onSubmit={submit} className="diary-form">
        <fieldset disabled={saving}>
          <label>
            이야기 제목 <span>*</span>
            <input
              autoFocus={Boolean(entry || initialTheme)}
              required
              maxLength={100}
              value={data.title}
              onChange={e => change("title", e.target.value)}
              placeholder="이날의 기억에 이름을 붙여주세요"
            />
          </label>
          <div className="form-grid">
            <label>
              방탈출 날짜 <span>*</span>
              <input
                type="date"
                required
                value={data.date}
                onChange={e => change("date", e.target.value)}
              />
            </label>
            <label>
              방탈출 장소 · 테마 <span>*</span>
              <input
                required
                maxLength={120}
                value={data.venue}
                onChange={e => {
                  setData(prev => ({
                    ...prev,
                    venue: e.target.value,
                    themeId: null,
                  }));
                  setPickedTheme(undefined);
                }}
                placeholder="매장 이름과 테마를 적어주세요"
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              이야기의 장르
              <select
                value={data.genre}
                onChange={e =>
                  change("genre", e.target.value as DiaryInput["genre"])
                }
              >
                {Object.entries(genres).map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
            <label>
              탈출 결과
              <select
                value={data.result}
                onChange={e =>
                  change("result", e.target.value as DiaryInput["result"])
                }
              >
                <option value="escaped">탈출 성공</option>
                <option value="failed">탈출 실패</option>
              </select>
            </label>
          </div>
          <div className="form-grid three">
            <label>
              함께한 인원
              <input
                type="number"
                min={1}
                max={20}
                required
                value={data.people}
                onChange={e => change("people", e.target.valueAsNumber)}
              />
            </label>
            <label>
              플레이 시간 (분)
              <input
                type="number"
                min={1}
                max={300}
                required
                value={data.minutes}
                onChange={e => change("minutes", e.target.valueAsNumber)}
              />
            </label>
            <div className="rating-field">
              <span>이날의 별점</span>
              <div className="rating-buttons">
                {[1, 2, 3, 4, 5].map(value => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`별점 ${value}점`}
                    aria-pressed={data.rating === value}
                    onClick={() => change("rating", value)}
                  >
                    <Star
                      size={24}
                      fill={value <= data.rating ? "currentColor" : "none"}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <label>
            기억하고 싶은 순간 <span>*</span>
            <textarea
              required
              maxLength={20000}
              rows={7}
              value={data.content}
              onChange={e => change("content", e.target.value)}
              placeholder="방 안의 분위기, 함께 웃었던 순간, 마지막 문이 열렸을 때의 기분… 나만의 이야기를 자유롭게 남겨주세요."
            />
          </label>
          <div className="form-finishes">
            <div>
              <span className="field-heading">객실 문의 색</span>
              <div className="color-options">
                {(["teal", "walnut", "indigo", "burgundy"] as const).map(
                  (color, i) => (
                    <button
                      type="button"
                      key={color}
                      className={`color-choice ${color} ${data.color === color ? "chosen" : ""}`}
                      aria-label={`${["청록", "호두나무", "남색", "와인"][i]} 문 선택`}
                      aria-pressed={data.color === color}
                      onClick={() => change("color", color)}
                    />
                  )
                )}
              </div>
            </div>
            <label className="favorite-check">
              <input
                type="checkbox"
                checked={data.favorite}
                onChange={e => change("favorite", e.target.checked)}
              />{" "}
              특별한 기억으로 보관하기
            </label>
          </div>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <div className="form-actions">
            <button type="button" className="button-quiet" onClick={onCancel}>
              돌아가기
            </button>
            <button type="submit" className="button-gold">
              {saving ? (
                <>
                  <Loader2 size={17} className="spin" /> 기억을 보관하는 중
                </>
              ) : (
                <>
                  {entry ? "기억 수정하기" : "이 기억 체크인하기"}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
          <p className="privacy-note">
            나의 개인 열쇠로만 열 수 있는 객실에 저장됩니다.
          </p>
        </fieldset>
      </form>
    </div>
  );
}
