import { ArrowLeft, ArrowRight, Moon, PenLine } from "lucide-react";
import { useLocation } from "wouter";
import type { ThemeEntry } from "@shared/theme";
import { ThemeSearchPanel } from "@/components/ThemeSearchPanel";
import { useSiteContent } from "@/contexts/SiteContentContext";

export default function ThemeCatalog() {
  const site = useSiteContent();
  const [, setLocation] = useLocation();

  const selectTheme = (theme: ThemeEntry) => {
    setLocation(`/?theme=${theme.id}`);
  };

  return (
    <div className="theme-catalog-page">
      <header className="theme-catalog-header">
        <div className="theme-catalog-header__inner">
          <a
            className="theme-catalog-brand"
            href="/"
            aria-label="문틈 호텔 로비로 이동"
          >
            <span className="theme-catalog-brand__door" aria-hidden="true">
              <Moon size={15} strokeWidth={1.15} />
              <i />
            </span>
            <span className="theme-catalog-brand__wordmark">
              {site.brand.name}
              <small>{site.brand.tagline}</small>
            </span>
          </a>
          <nav className="theme-catalog-nav" aria-label="카탈로그 메뉴">
            <a href="/">
              <ArrowLeft size={15} aria-hidden="true" /> 나의 기억
            </a>
            <a className="theme-catalog-nav__write" href="/?write=1">
              <PenLine size={14} aria-hidden="true" /> 테마 직접 입력
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section
          className="theme-catalog-hero"
          aria-labelledby="theme-catalog-title"
        >
          <div className="theme-catalog-hero__door" aria-hidden="true">
            <span className="theme-catalog-hero__moon">
              <Moon size={24} strokeWidth={1} />
            </span>
            <i className="theme-catalog-hero__knob" />
          </div>
          <div className="theme-catalog-hero__content">
            <span className="theme-catalog-hero__eyebrow">
              THE THEME ARCHIVE
            </span>
            <h1 id="theme-catalog-title">어떤 문을 열어볼까요?</h1>
            <p>
              남기고 싶은 기억의 시작점을 찾아보세요. 확인된 매장 안내를
              바탕으로, 기록할 테마를 고를 수 있습니다.
            </p>
            <a href="#theme-search" className="theme-catalog-hero__jump">
              테마 찾아보기 <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <span className="theme-catalog-hero__number" aria-hidden="true">
            02 <i>/ THE ARCHIVE</i>
          </span>
        </section>

        <section className="theme-catalog-content" id="theme-search">
          <div className="theme-catalog-content__heading">
            <div>
              <span>THE CURATED DOORS</span>
              <h2>기억으로 이어지는 테마</h2>
            </div>
            <a href="/?write=1">
              목록에 없다면 직접 입력{" "}
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
          <ThemeSearchPanel onSelect={selectTheme} />
        </section>
      </main>

      <footer className="theme-catalog-footer">
        <span>MOONTUM HOTEL · THEME ARCHIVE</span>
        <a href="/">
          문틈 호텔 로비로 돌아가기 <ArrowRight size={13} aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}
