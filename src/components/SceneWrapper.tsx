"use client";

import { useEffect, type ReactNode } from "react";
import { useAppShell } from "./AppShell";
import type { SceneTheme } from "./ThreeScene";

/**
 * Lightweight page wrapper that informs the persistent root ThreeScene
 * of the active page's visual theme without ever destroying or recreating
 * the WebGL canvas on route changes.
 */
export default function SceneWrapper({
  children,
  theme,
}: {
  children: ReactNode;
  theme?: SceneTheme;
}) {
  const { setThemeOverride } = useAppShell();

  useEffect(() => {
    if (theme) {
      setThemeOverride(theme);
    }
    return () => {
      setThemeOverride(null);
    };
  }, [theme, setThemeOverride]);

  return <>{children}</>;
}
