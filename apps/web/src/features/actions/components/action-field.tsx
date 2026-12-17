import { FormField } from '@/components/form-field';
import { ChoiceField } from './choice-field';
import type { FieldProps } from './field-props';
import { RemoteField } from './remote-field';

function inputType(kind: string): 'text' | 'email' | 'password' {
  if (kind === 'password') return 'password';
  return kind === 'email' ? 'email' : 'text';
}

const NUMERIC = { inputMode: 'decimal', className: 'font-mono' } as const;

export function ActionField(props: FieldProps) {
  const { field, id, values, onChange } = props;
  if (field.kind === 'remote' && field.source)
    return <RemoteField {...props} source={field.source} />;
  if (field.kind === 'choice') return <ChoiceField {...props} />;
  const change = (event: { readonly target: { readonly value: string } }) => {
    onChange(field.name, event.target.value);
  };
  const common = {
    id,
    label: field.label,
    type: inputType(field.kind),
    autoComplete: 'off',
    spellCheck: false,
  } as const;
  const mode = field.kind === 'decimal' ? NUMERIC : {};
  return <FormField {...common} {...mode} value={values[field.name] ?? ''} onChange={change} />;
}
