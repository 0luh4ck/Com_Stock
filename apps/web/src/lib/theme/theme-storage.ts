export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'stock.theme';

export function readStoredTheme(): Theme {
  return window.localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
}

export function persistTheme(theme: Theme): void {
  window.localStorage.setItem(STORAGE_KEY, theme);
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}
