import { Button } from '@/components/ui/button';
import type { ActionSpec, FieldValues } from '../api/action-types';
import { useActionForm } from '../api/use-action-form';
import { ActionField } from './action-field';

interface FieldListProps {
  readonly spec: ActionSpec;
  readonly values: FieldValues;
  readonly onChange: (name: string, value: string) => void;
}

function FieldList({ spec, values, onChange }: FieldListProps) {
  return spec.fields.map((field) => (
    <ActionField
      key={field.name}
      field={field}
      id={`${spec.id}-${field.name}`}
      values={values}
      onChange={onChange}
    />
  ));
}

export function ActionForm({ spec }: { readonly spec: ActionSpec }) {
  const { values, setValue, submit, failure, pending } = useActionForm(spec);
  const send = (event: { readonly preventDefault: () => void }) => {
    event.preventDefault();
    void submit();
  };
  return (
    <form aria-label={spec.title} className="flex max-w-md flex-col gap-4" onSubmit={send}>
      <FieldList spec={spec} values={values} onChange={setValue} />
      {failure && (
        <p role="alert" className="text-danger-text text-sm">
          {failure}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-11">
        {spec.title}
      </Button>
    </form>
  );
}
