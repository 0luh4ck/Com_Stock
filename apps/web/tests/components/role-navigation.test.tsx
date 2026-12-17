import type { Role } from '@stock/shared';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it } from 'vitest';
import { RequirePermission } from '@/components/require-permission';
import { Sidebar } from '@/layouts/sidebar';
import { WithRole } from '../lib/session-fixtures';

function renderSidebar(role: Role) {
  render(
    <WithRole role={role}>
      <MemoryRouter>
        <Sidebar onNavigate={() => undefined} />
      </MemoryRouter>
    </WithRole>,
  );
  return screen.getAllByRole('link').map((link) => link.textContent);
}

it('affiche tout le menu à l’administrateur', () => {
  const labels = renderSidebar('ADMIN');
  expect(labels).toEqual(
    expect.arrayContaining(['Utilisateurs', 'Journal d’audit', 'Valorisation']),
  );
  expect(labels).toHaveLength(13);
});

it('masque audit, utilisateurs et valorisation au magasinier', () => {
  const labels = renderSidebar('STOREKEEPER');
  expect(labels).toContain('Mouvements');
  expect(labels).not.toContain('Utilisateurs');
  expect(labels).not.toContain('Journal d’audit');
  expect(labels).not.toContain('Valorisation');
});

it('laisse l’auditeur lire audit et valorisation sans pouvoir saisir de mouvement', () => {
  const labels = renderSidebar('AUDITOR');
  expect(labels).toEqual(expect.arrayContaining(['Journal d’audit', 'Valorisation']));
  expect(labels).not.toContain('Mouvements');
  expect(labels).not.toContain('Utilisateurs');
});

function renderGuarded(role: Role) {
  render(
    <WithRole role={role}>
      <MemoryRouter initialEntries={['/utilisateurs']}>
        <Routes>
          <Route element={<RequirePermission permission="USER_MANAGE" />}>
            <Route path="/utilisateurs" element={<p>Liste des utilisateurs</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </WithRole>,
  );
}

it('refuse l’accès direct à une page sans permission', () => {
  renderGuarded('MANAGER');
  expect(screen.queryByText('Liste des utilisateurs')).not.toBeInTheDocument();
});

it('autorise l’accès direct avec la permission', () => {
  renderGuarded('ADMIN');
  expect(screen.getByText('Liste des utilisateurs')).toBeInTheDocument();
});
