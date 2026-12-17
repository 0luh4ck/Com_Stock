import { useState } from 'react';
import type { FieldValues } from './action-types';

export function useFieldValues() {
  const [values, setValues] = useState<FieldValues>({});
  const setValue = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
  };
  return {
    values,
    setValue,
    clear: () => {
      setValues({});
    },
  };
}
