import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it } from 'vitest';
import { ProtectedRoute } from '@/components/protected-route';
import { SessionContext, type SessionStatus } from '@/features/auth/hooks/session-context';

function renderAt(status: SessionStatus) {
  const value = {
    status,
    user: null,
    signIn: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
  };
  return render(
    <SessionContext.Provider value={value}>
      <MemoryRouter initialEntries={['/secret']}>
        <Routes>
          <Route path="/connexion" element={<p>Page de connexion</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/secret" element={<p>Contenu protégé</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </SessionContext.Provider>,
  );
}

it('redirige un visiteur anonyme vers la connexion', () => {
  renderAt('anonymous');
  expect(screen.getByText('Page de connexion')).toBeInTheDocument();
  expect(screen.queryByText('Contenu protégé')).not.toBeInTheDocument();
});

it('affiche un état de chargement annoncé pendant la restauration de session', () => {
  renderAt('loading');
  expect(screen.getByRole('status')).toHaveTextContent('Chargement');
  expect(screen.queryByText('Contenu protégé')).not.toBeInTheDocument();
});

it('affiche le contenu pour un utilisateur connecté', () => {
  renderAt('authenticated');
  expect(screen.getByText('Contenu protégé')).toBeInTheDocument();
});
