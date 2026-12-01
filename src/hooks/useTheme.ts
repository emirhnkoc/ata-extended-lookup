import { useCallback, useEffect, useState } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';
const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: '#F4F5F7',
  dark: '#0B0F14',
};

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredPreference(): ThemePreference {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Storage unavailable
  }
  return 'system';
}

function syncDocumentMeta(preference: ThemePreference, resolved: ResolvedTheme) {
  const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (colorSchemeMeta) {
    colorSchemeMeta.content = preference === 'system' ? 'light dark' : preference;
  }

  // Keep theme-color metas synchronized with resolved theme when overridden
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  metas.forEach((meta) => {
    meta.content = THEME_COLORS[resolved];
  });
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() => readStoredPreference());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  const resolvedTheme: ResolvedTheme = preference === 'system' ? systemTheme : preference;

  useEffect(() => {
    syncDocumentMeta(preference, resolvedTheme);
  }, [preference, resolvedTheme]);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mql.addEventListener('change', onSystemChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setPreference(readStoredPreference());
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mql.removeEventListener('change', onSystemChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  /**
   * Follows Modern Web Guidance two-state toggle:
   * - Targets the opposite of the currently rendered theme.
   * - Removes stored override when returning to system default.
   */
  const toggleTheme = useCallback(() => {
    const currentSys = getSystemTheme();
    const currentResolved = preference === 'system' ? currentSys : preference;
    const target: ResolvedTheme = currentResolved === 'dark' ? 'light' : 'dark';

    try {
      if (target === currentSys) {
        localStorage.removeItem(STORAGE_KEY);
        setPreference('system');
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        setPreference(target);
      }
    } catch {
      setPreference(target === currentSys ? 'system' : target);
    }
  }, [preference]);

  return { preference, resolvedTheme, toggleTheme };
}
