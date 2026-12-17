import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { useClosePeriodForm } from '../hooks/use-close-period-form';
import { ClosePeriodFields } from './close-period-fields';

const WARNING =
  'Aucun mouvement ne pourra plus être créé ni modifié dans cette période. Il n’existe pas de réouverture.';

export function ClosePeriodForm() {
  const { form, submit, pending, confirm, cancel } = useClosePeriodForm();
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-wrap items-end gap-4">
      <ClosePeriodFields form={form} />
      <Button type="submit" variant="outline" className="h-11">
        Clôturer la période
      </Button>
      <ConfirmDialog
        open={pending !== null}
        title="Clôturer la période ?"
        description={WARNING}
        confirmLabel="Clôturer"
        onConfirm={() => void confirm()}
        onCancel={cancel}
      />
    </form>
  );
}
