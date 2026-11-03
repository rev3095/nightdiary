import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import {
  FONT_OPTIONS,
  normalizeSiteContent,
  type FontRole,
  type SiteContent,
} from "@shared/siteContent";
import savedContent from "@/content/site.json";

export const EDITOR_DRAFT_MESSAGE = "site-editor:draft";
export const EDITOR_READY_MESSAGE = "site-editor:ready";

const initialContent = normalizeSiteContent(savedContent);
const SiteContentContext = createContext<SiteContent>(initialContent);

// The /editor page shows the site in a same-origin iframe and streams drafts into it.
function isEditorPreview() {
  try {
    return (
      window.parent !== window &&
      window.parent.location.origin === window.location.origin &&
      window.parent.location.pathname === "/editor"
    );
  } catch {
    return false;
  }
}

function fontStack(role: FontRole, family: string) {
  const option = FONT_OPTIONS[role].find(item => item.family === family);
  return `"${family}", ${option?.fallback ?? "serif"}`;
}

function loadFont(role: FontRole, family: string) {
  const option = FONT_OPTIONS[role].find(item => item.family === family);
  const id = `site-font-${role}`;
  const existing = document.getElementById(id) as HTMLLinkElement | null;
  if (!option?.google) {
    existing?.remove();
    return;
  }
  const href = `https://fonts.googleapis.com/css2?family=${option.family.replaceAll(" ", "+")}:${option.google}&display=swap`;
  if (existing?.href === href) return;
  const link = existing ?? document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = href;
  if (!existing) document.head.appendChild(link);
}

function applyDesign({ design }: SiteContent) {
  const root = document.documentElement.style;
  root.setProperty("--background", design.background);
  root.setProperty("--foreground", design.foreground);
  root.setProperty("--card", design.card);
  root.setProperty("--primary", design.gold);
  root.setProperty("--gold", design.gold);
  root.setProperty("--muted-text", design.muted);
  root.setProperty("--serif", fontStack("serif", design.serifFont));
  root.setProperty("--sans", fontStack("sans", design.sansFont));
  root.setProperty("--latin", fontStack("latin", design.latinFont));
  root.setProperty(
    "--hero-image",
    design.heroImage ? `url("${design.heroImage}")` : "none"
  );
  root.setProperty("--hero-scale", String(design.heroScale));
  loadFont("serif", design.serifFont);
  loadFont("sans", design.sansFont);
  loadFont("latin", design.latinFont);
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(initialContent);

  useEffect(() => applyDesign(content), [content]);

  useEffect(() => {
    if (!isEditorPreview()) return;
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== EDITOR_DRAFT_MESSAGE) return;
      setContent(normalizeSiteContent(event.data.content));
    };
    window.addEventListener("message", receive);
    window.parent.postMessage(
      { type: EDITOR_READY_MESSAGE },
      window.location.origin
    );
    return () => window.removeEventListener("message", receive);
  }, []);

  return (
    <SiteContentContext.Provider value={content}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}

// Renders "\n" in editable copy as line breaks.
export function Lines({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </>
  );
}
