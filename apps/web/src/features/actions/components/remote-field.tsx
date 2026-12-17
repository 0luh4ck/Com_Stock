import { useState } from 'react';
import { EntityPicker } from '@/features/movements/components/entity-picker';
import type { RemoteSource } from '../api/action-types';
import { useRemoteOptions } from '../api/remote-options';
import type { FieldProps } from './field-props';

export function RemoteField(props: FieldProps & { readonly source: RemoteSource }) {
  const { field, id, values, onChange, source } = props;
  const [search, setSearch] = useState('');
  const options = useRemoteOptions(source, search.trim(), values);
  const picker = { id, label: field.label, options, search, value: values[field.name] ?? '' };
  const select = (selected: string) => {
    onChange(field.name, selected);
  };
  return <EntityPicker {...picker} onSearch={setSearch} onSelect={select} />;
}
