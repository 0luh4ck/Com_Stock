import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { ThemeToggle } from '@/components/theme-toggle';
import { ThemeProvider } from '@/lib/theme/theme-provider';

function renderToggle() {
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );
}

it('démarre en clair par défaut', () => {
  renderToggle();
  expect(document.documentElement).not.toHaveClass('dark');
  expect(screen.getByRole('button', { name: 'Passer au thème sombre' })).toBeInTheDocument();
});

it('bascule en sombre et persiste le choix dans localStorage', async () => {
  renderToggle();
  await userEvent.click(screen.getByRole('button', { name: 'Passer au thème sombre' }));
  expect(document.documentElement).toHaveClass('dark');
  expect(window.localStorage.getItem('stock.theme')).toBe('dark');
  expect(screen.getByRole('button', { name: 'Passer au thème clair' })).toBeInTheDocument();
});

it('restaure le thème sombre enregistré au démarrage', () => {
  window.localStorage.setItem('stock.theme', 'dark');
  renderToggle();
  expect(document.documentElement).toHaveClass('dark');
});
