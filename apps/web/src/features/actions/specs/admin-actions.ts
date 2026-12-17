import type { ActionSpec, ChoiceOption } from '../api/action-types';
import { USER } from './sources';

const ROLES: readonly ChoiceOption[] = [
  { value: 'ADMIN', label: 'Administrateur' },
  { value: 'MANAGER', label: 'Gestionnaire de stock' },
  { value: 'STOREKEEPER', label: 'Magasinier' },
  { value: 'AUDITOR', label: 'Auditeur' },
];

const PARTY_TYPES: readonly ChoiceOption[] = [
  { value: 'SUPPLIER', label: 'Fournisseur' },
  { value: 'CUSTOMER', label: 'Client' },
];

export const PARTY_ACTIONS: readonly ActionSpec[] = [
  {
    id: 'party-create',
    title: 'Créer un tiers',
    permission: 'CATALOG_WRITE',
    method: 'POST',
    path: '/parties',
    fields: [
      { name: 'type', label: 'Type', kind: 'choice', options: PARTY_TYPES },
      { name: 'code', label: 'Code', kind: 'text' },
      { name: 'name', label: 'Nom', kind: 'text' },
      { name: 'email', label: 'Adresse e-mail', kind: 'email', optional: true },
    ],
    body: { type: 'type', code: 'code', name: 'name', email: 'email' },
    success: 'Tiers créé',
  },
];

export const USER_ACTIONS: readonly ActionSpec[] = [
  {
    id: 'user-create',
    title: 'Créer un utilisateur',
    permission: 'USER_MANAGE',
    method: 'POST',
    path: '/users',
    fields: [
      { name: 'email', label: 'Adresse e-mail', kind: 'email' },
      { name: 'displayName', label: 'Nom affiché', kind: 'text' },
      { name: 'role', label: 'Rôle', kind: 'choice', options: ROLES },
      { name: 'password', label: 'Mot de passe', kind: 'password' },
    ],
    body: { email: 'email', displayName: 'displayName', role: 'role', password: 'password' },
    success: 'Utilisateur créé',
  },
  {
    id: 'user-role',
    title: 'Changer le rôle d’un utilisateur',
    permission: 'USER_MANAGE',
    method: 'PATCH',
    path: '/users/:id',
    fields: [
      { name: 'id', label: 'Utilisateur', kind: 'remote', source: USER },
      { name: 'role', label: 'Nouveau rôle', kind: 'choice', options: ROLES },
    ],
    body: { role: 'role' },
    success: 'Rôle modifié',
  },
];

export const RATE_ACTIONS: readonly ActionSpec[] = [
  {
    id: 'rate-create',
    title: 'Saisir un taux de change',
    permission: 'EXCHANGE_RATE_WRITE',
    method: 'POST',
    path: '/exchange-rates',
    fields: [
      { name: 'currencyCode', label: 'Devise (EUR ou USD)', kind: 'text' },
      { name: 'rate', label: 'Taux en XOF', kind: 'decimal' },
    ],
    body: { currencyCode: 'currencyCode', rate: 'rate' },
    success: 'Taux enregistré',
  },
];
