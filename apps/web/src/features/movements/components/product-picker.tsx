import { useState } from 'react';
import { useProducts } from '@/features/products/api/products-api';
import { useWedgeScanner } from '@/features/scan/hooks/use-wedge-scanner';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { EntityPicker } from './entity-picker';

interface ProductPickerProps {
  readonly value: string;
  readonly onSelect: (id: string) => void;
  readonly error?: string | undefined;
}

export function ProductPicker({ value, onSelect, error }: ProductPickerProps) {
  const [search, setSearch] = useState('');
  useWedgeScanner(setSearch);
  const q = useDebouncedValue(search.trim(), 200);
  const { data } = useProducts({ q, page: 1, pageSize: 20 });
  const options = (data?.items ?? []).map((p) => ({ id: p.id, label: `${p.sku} — ${p.name}` }));
  const props = { id: 'productId', label: 'Produit', options, search, value, error };
  return <EntityPicker {...props} onSearch={setSearch} onSelect={onSelect} />;
}
