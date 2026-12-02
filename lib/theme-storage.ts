export type ThemeValue = "light" | "dark" | "system";

export interface ThemeStorage {
  get(): Promise<ThemeValue | null>;
  set(value: ThemeValue): Promise<void>;
}

export const THEME_KEY = "theme";
export const VALID_THEMES: ReadonlySet<string> = new Set<ThemeValue>(["light", "dark", "system"]);
export const VALID_THEME_PATTERN = "light|dark|system" as const;

export function isTheme(value: string): value is ThemeValue {
  return VALID_THEMES.has(value);
}

class LocalStorageThemeStorage implements ThemeStorage {
  async get(): Promise<ThemeValue | null> {
    try {
      const raw = localStorage.getItem(THEME_KEY);
      return raw && isTheme(raw) ? raw : null;
    } catch {
      return null;
    }
  }

  async set(value: ThemeValue): Promise<void> {
    if (!isTheme(value)) return;
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {
      // quota exceeded, incognito, or storage disabled — silently ignore
    }
  }
}

/** Persistencia activa del tema. Solo localStorage (ADR 0003 superseded). */
export const themeStorage: ThemeStorage = new LocalStorageThemeStorage();
