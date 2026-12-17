import type { FieldSpec, FieldValues } from '../api/action-types';

export interface FieldProps {
  readonly field: FieldSpec;
  readonly id: string;
  readonly values: FieldValues;
  readonly onChange: (name: string, value: string) => void;
}
