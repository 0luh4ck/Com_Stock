import { Label } from '@/components/ui/label';
import type { FieldProps } from './field-props';

const SELECT_CLASS = 'border-input bg-background h-11 w-full rounded-md border px-3 text-sm md:h-9';

export function ChoiceField({ field, id, values, onChange }: FieldProps) {
  const change = (event: { readonly target: { readonly value: string } }) => {
    onChange(field.name, event.target.value);
  };
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{field.label}</Label>
      <select id={id} className={SELECT_CLASS} value={values[field.name] ?? ''} onChange={change}>
        <option value="">Sélectionner…</option>
        {(field.options ?? []).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
