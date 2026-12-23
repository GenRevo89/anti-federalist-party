"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import type { SceneTheme } from "./ThreeScene";

const ThreeScene = dynamic(() => import("./ThreeScene"), { ssr: false });
const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });

interface AppShellContextValue {
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  isCommandPaletteOpen: boolean;
  setThemeOverride: (theme: SceneTheme | null) => void;
}

const AppShellContext = createContext<AppShellContextValue>({
  openCommandPalette: () => {},
  closeCommandPalette: () => {},
  isCommandPaletteOpen: false,
  setThemeOverride: () => {},
});

export function useAppShell() {
  return useContext(AppShellContext);
}

function inferThemeFromPathname(pathname: string): SceneTheme {
  if (pathname === "/" || pathname.startsWith("/manifesto")) return "main";
  if (pathname.startsWith("/transparency/government")) return "matrix";
  if (pathname.startsWith("/transparency")) return "transparency";
  if (pathname.startsWith("/library")) return "library";
  if (pathname.startsWith("/refuting-the-federalist-papers")) return "refutations";
  if (pathname.startsWith("/compare")) return "compare";
  if (pathname.startsWith("/chapters/")) {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length >= 3) return "county";
    return "chapters";
  }
  if (pathname.startsWith("/chapters") || pathname.startsWith("/cities") || pathname.startsWith("/documents")) {
    return "chapters";
  }
  if (pathname.startsWith("/founders")) return "library";
  return "main";
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const scrollRef = useRef(0);
  const [themeOverride, setThemeOverride] = useState<SceneTheme | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const openCommandPalette = useCallback(() => setPaletteOpen(true), []);
  const closeCommandPalette = useCallback(() => setPaletteOpen(false), []);

  // Reset theme override on route change
  useEffect(() => {
    setThemeOverride(null);
  }, [pathname]);

  // Continuous normalized scroll progress for persistent WebGL sculpture
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      scrollRef.current = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeTheme = themeOverride ?? inferThemeFromPathname(pathname);

  return (
    <AppShellContext.Provider
      value={{
        openCommandPalette,
        closeCommandPalette,
        isCommandPaletteOpen: paletteOpen,
        setThemeOverride,
      }}
    >
      {/* Skip-to-content accessibility link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Persistent Route-Aware 3D Monumental WebGL Canvas */}
      <div className="scene-fixed" aria-hidden="true">
        <ThreeScene scrollRef={scrollRef} theme={activeTheme} />
      </div>

      {/* Subtle architectural noise & vignette atmosphere */}
      <div className="civic-vignette" aria-hidden="true" />
      <div className="civic-grain" aria-hidden="true" />

      {/* Route Content */}
      <div id="main-content" className="scene-content">
        {children}
      </div>

      {/* Global Civic Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette open={paletteOpen} onClose={closeCommandPalette} />
    </AppShellContext.Provider>
  );
}
