import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  KeyRound,
  MapPin,
  Pencil,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { genres, type DiaryEntry } from "@shared/diary";

export function DiaryDetail({
  entry,
  busy,
  onEdit,
  onDelete,
  onFavorite,
  onNew,
  onClose,
}: {
  entry: DiaryEntry;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onFavorite: () => void;
  onNew: () => void;
  onClose: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <div className="detail-room">
      <aside className={`detail-side door-${entry.color}`}>
        <KeyRound className="detail-key" strokeWidth={1} size={35} />
        <span className="detail-room-label">MEMORY SUITE</span>
        <span className="detail-number">
          {entry.sample ? Math.abs(entry.id) : 100 + entry.id}
        </span>
        <div className="detail-side-rule" />
        <span className="detail-genre">{genres[entry.genre]}</span>
        <span className={`detail-status ${entry.result}`}>
          {entry.result === "escaped" ? (
            <>
              <Check size={14} /> 탈출 성공
            </>
          ) : (
            "다음 이야기를 기약하며"
          )}
        </span>
        <div className="detail-side-bottom">
          Every door
          <br />
          holds a story.
        </div>
      </aside>
      <div className="detail-content">
        <div className="modal-eyebrow">
          {entry.sample ? "A SAMPLE MEMORY" : "YOUR ESCAPE STORY"}
        </div>
        <h2>{entry.title}</h2>
        <div className="detail-metadata">
          <span>
            <CalendarDays size={14} />
            {entry.date.replaceAll("-", ".")}
          </span>
          <span>
            <MapPin size={14} />
            {entry.venue}
          </span>
          <span>
            <Users size={14} />
            {entry.people}명
          </span>
          <span>
            <Clock3 size={14} />
            {entry.minutes}분
          </span>
        </div>
        <div className="detail-rating">
          {[1, 2, 3, 4, 5].map(value => (
            <Star
              key={value}
              size={16}
              fill={value <= entry.rating ? "currentColor" : "none"}
            />
          ))}
          <span>{entry.rating}.0 / 5.0</span>
        </div>
        {entry.sample && (
          <p className="sample-notice">
            호텔을 둘러보기 위한 가상의 예시 일기입니다. 실제 테마나 후기가
            아닙니다.
          </p>
        )}
        <div className="journal-body">{entry.content}</div>
        <div className="journal-end">✦</div>
        {confirmDelete ? (
          <div className="delete-confirm" role="alert">
            <strong>이 기억의 문을 닫을까요?</strong>
            <p>삭제한 일기는 복원할 수 없습니다.</p>
            <div>
              <button
                className="button-quiet"
                onClick={() => setConfirmDelete(false)}
              >
                계속 보관하기
              </button>
              <button
                className="button-danger"
                disabled={busy}
                onClick={onDelete}
              >
                {busy ? "삭제 중…" : "기록 삭제"}
              </button>
            </div>
          </div>
        ) : (
          <div className="detail-actions">
            <button className="button-quiet back-action" onClick={onClose}>
              <ArrowLeft size={15} /> 복도로 돌아가기
            </button>
            {entry.sample ? (
              <button className="button-gold" onClick={onNew}>
                나의 이야기 기록하기
                <ArrowRight size={16} />
              </button>
            ) : (
              <div className="detail-tools">
                <button
                  aria-label={
                    entry.favorite ? "특별한 기억 해제" : "특별한 기억으로 보관"
                  }
                  className={`icon-button ${entry.favorite ? "active" : ""}`}
                  disabled={busy}
                  onClick={onFavorite}
                >
                  <Star
                    size={18}
                    fill={entry.favorite ? "currentColor" : "none"}
                  />
                </button>
                <button
                  className="icon-button"
                  aria-label="일기 수정"
                  onClick={onEdit}
                >
                  <Pencil size={18} />
                </button>
                <button
                  className="icon-button"
                  aria-label="일기 삭제"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
