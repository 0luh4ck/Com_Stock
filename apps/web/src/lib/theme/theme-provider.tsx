import { useMemo, useState, type ReactNode } from 'react';
import { applyTheme, persistTheme, readStoredTheme, type Theme } from './theme-storage';
import { ThemeContext } from './use-theme';

function initialTheme(): Theme {
  const theme = readStoredTheme();
  applyTheme(theme);
  return theme;
}

export function ThemeProvider({ children }: { readonly children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => {
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        persistTheme(next);
        setTheme(next);
      },
    }),
    [theme],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
