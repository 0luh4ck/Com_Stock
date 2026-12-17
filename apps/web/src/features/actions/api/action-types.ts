import type { Permission } from '@stock/shared';

export type FieldKind = 'text' | 'email' | 'password' | 'decimal' | 'choice' | 'remote';

export interface RemoteSource {
  readonly path: string;
  readonly label: string;
  readonly query?: Readonly<Record<string, string>>;
  readonly itemsKey?: string;
  readonly dependsOn?: string;
  readonly searchable?: boolean;
}

export interface ChoiceOption {
  readonly value: string;
  readonly label: string;
}

export interface FieldSpec {
  readonly name: string;
  readonly label: string;
  readonly kind: FieldKind;
  readonly optional?: boolean;
  readonly options?: readonly ChoiceOption[];
  readonly source?: RemoteSource;
}

export interface ArrayBody {
  readonly array: Readonly<Record<string, string>>;
}

export interface ActionSpec {
  readonly id: string;
  readonly title: string;
  readonly permission: Permission;
  readonly method: 'POST' | 'PUT' | 'PATCH';
  readonly path: string;
  readonly fields: readonly FieldSpec[];
  readonly body: Readonly<Record<string, string | ArrayBody>>;
  readonly success: string;
}

export type FieldValues = Readonly<Record<string, string>>;
