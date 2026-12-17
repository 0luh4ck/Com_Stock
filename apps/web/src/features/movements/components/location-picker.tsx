import { useState } from 'react';
import { useLocations } from '@/features/locations/api/locations-api';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { EntityPicker } from './entity-picker';

interface LocationPickerProps {
  readonly value: string;
  readonly onSelect: (id: string) => void;
  readonly error?: string | undefined;
}

export function LocationPicker({ value, onSelect, error }: LocationPickerProps) {
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search.trim(), 200);
  const { data } = useLocations({ q, page: 1, pageSize: 20 });
  const bins = (data?.items ?? []).filter((location) => location.type === 'BIN');
  const options = bins.map((bin) => ({ id: bin.id, label: `${bin.code} — ${bin.name}` }));
  const props = { id: 'locationId', label: 'Emplacement', options, search, value, error };
  return <EntityPicker {...props} onSearch={setSearch} onSelect={onSelect} />;
}
