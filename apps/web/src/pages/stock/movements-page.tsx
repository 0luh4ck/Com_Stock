import { useState } from 'react';
import type { MovementKind } from '@/features/movements/api/movements-api';
import { ActionPanel } from '@/features/actions/components/action-panel';
import { MOVEMENT_ACTIONS } from '@/features/actions/specs/movement-actions';
import { KindSwitch } from '@/features/movements/components/kind-switch';
import { MovementForm } from '@/features/movements/components/movement-form';

export function MovementsPage() {
  const [kind, setKind] = useState<MovementKind>('receipts');
  return (
    <>
      <h1 className="text-2xl">Mouvements</h1>
      <KindSwitch kind={kind} onChange={setKind} />
      <MovementForm key={kind} kind={kind} />
      <ActionPanel actions={MOVEMENT_ACTIONS} />
    </>
  );
}
