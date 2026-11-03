import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Flower2,
  KeyRound,
  MoonStar,
  Plus,
  Sparkles,
  Star,
  TrainFront,
} from "lucide-react";
import { genres, type DiaryEntry } from "@shared/diary";

const symbols = {
  fantasy: MoonStar,
  mystery: BookOpen,
  horror: Sparkles,
  adventure: TrainFront,
  emotion: Flower2,
};

export function DoorCard({
  entry,
  number,
  onOpen,
}: {
  entry: DiaryEntry;
  number: number;
  onOpen: () => void;
}) {
  const [opening, setOpening] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const Symbol = symbols[entry.genre];
  const open = () => {
    if (opening) return;
    setOpening(true);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    timer.current = setTimeout(
      () => {
        onOpen();
        setOpening(false);
      },
      reduced ? 0 : 620
    );
  };
  return (
    <article className="room-card">
      <button
        className={`door-frame door-${entry.color} ${opening ? "opening" : ""}`}
        onClick={open}
        aria-label={`${entry.title} 일기 객실 열기`}
      >
        <span className="door-light" />
        <span className="door-leaf">
          <span className="door-topline" />
          <span className="door-number">
            <span>ROOM</span>
            {String(number).padStart(3, "0")}
          </span>
          <span className="door-upper-panel">
            <span className="door-ornament">✦</span>
            <Symbol strokeWidth={1} />
            <span className="door-ornament">✦</span>
          </span>
          <span className="door-handle">
            <i />
            <b />
          </span>
          <span className="door-lower-panel">
            <span className="door-result">
              {entry.result === "escaped" ? "ESCAPED" : "TO BE CONTINUED"}
            </span>
            <span className="door-knock">문을 열어 기억을 만나세요</span>
          </span>
          {entry.favorite && (
            <Star className="favorite-mark" fill="currentColor" size={14} />
          )}
        </span>
        <span className="door-threshold" />
        <span className="open-caption">
          <KeyRound size={14} /> 이야기 속으로
        </span>
      </button>
      <div className="room-caption">
        <div className="room-meta">
          <span>{entry.date.replaceAll("-", ".")}</span>
          <span>{genres[entry.genre]}</span>
        </div>
        <button className="room-title" onClick={open}>
          {entry.title}
        </button>
        <p className="room-venue">{entry.venue}</p>
        <div className="room-bottom">
          <span className="stars" aria-label={`별점 ${entry.rating}점`}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                size={12}
                fill={i < entry.rating ? "currentColor" : "none"}
                className={i < entry.rating ? "" : "star-empty"}
              />
            ))}
          </span>
          <span className={`result-label ${entry.result}`}>
            {entry.result === "escaped" ? "탈출 성공" : "탈출 실패"}
          </span>
        </div>
      </div>
    </article>
  );
}

export function NewDoorCard({ onOpen }: { onOpen: () => void }) {
  return (
    <article className="room-card new-room">
      <button
        className="door-frame new-door"
        onClick={onOpen}
        aria-label="새 방탈출 일기 작성"
      >
        <span className="vacant-plate">VACANT</span>
        <span className="new-door-center">
          <span className="new-plus">
            <Plus strokeWidth={1} size={27} />
          </span>
          <strong>아직 쓰이지 않은 이야기</strong>
          <span>다음 기억이 머무를 방</span>
        </span>
        <span className="new-door-bottom">
          <KeyRound size={16} /> 새로운 객실 열기
        </span>
      </button>
      <div className="room-caption">
        <div className="room-meta">
          <span>YOUR NEXT STORY</span>
        </div>
        <button className="room-title" onClick={onOpen}>
          새로운 기억을 체크인하세요
        </button>
        <p className="room-venue">방탈출이 끝나도, 이야기는 계속됩니다.</p>
      </div>
    </article>
  );
}
