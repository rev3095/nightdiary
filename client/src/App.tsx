import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { SiteContentProvider } from "./contexts/SiteContentContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import ThemeCatalog from "./pages/ThemeCatalog";

// The editor saves through the Vite dev server, so it only exists in development
// builds and is stripped from production bundles.
const SiteEditor = import.meta.env.DEV
  ? lazy(() => import("./pages/SiteEditor"))
  : null;

function EditorRoute() {
  return SiteEditor ? (
    <Suspense fallback={null}>
      <SiteEditor />
    </Suspense>
  ) : (
    <NotFound />
  );
}

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/themes"} component={ThemeCatalog} />
      {SiteEditor && <Route path={"/editor"} component={EditorRoute} />}
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        // switchable
      >
        <SiteContentProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </SiteContentProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
