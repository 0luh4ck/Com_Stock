import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface PickerOption {
  readonly id: string;
  readonly label: string;
}

interface PickerSelectProps {
  readonly id: string;
  readonly label: string;
  readonly options: readonly PickerOption[];
  readonly value: string;
  readonly onSelect: (id: string) => void;
  readonly error?: string | undefined;
}

const SELECT_CLASS = 'border-input bg-background h-11 w-full rounded-md border px-3 text-sm md:h-9';

function Choices({ options }: { readonly options: readonly PickerOption[] }) {
  return (
    <>
      <option value="">Sélectionner…</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </>
  );
}

function PickerSelect({ id, label, options, value, onSelect, error }: PickerSelectProps) {
  return (
    <select
      id={id}
      aria-label={`${label}, résultats`}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      className={SELECT_CLASS}
      value={value}
      onChange={(event) => {
        onSelect(event.target.value);
      }}
    >
      <Choices options={options} />
    </select>
  );
}

interface PickerSearchProps {
  readonly id: string;
  readonly search: string;
  readonly onSearch: (text: string) => void;
}

function PickerSearch({ id, search, onSearch }: PickerSearchProps) {
  return (
    <Input
      id={`${id}-search`}
      type="search"
      placeholder="Filtrer…"
      autoComplete="off"
      spellCheck={false}
      name={`${id}-filtre`}
      value={search}
      onChange={(event) => {
        onSearch(event.target.value);
      }}
    />
  );
}

interface EntityPickerProps extends PickerSelectProps {
  readonly search: string;
  readonly onSearch: (text: string) => void;
}

export function EntityPicker({ search, onSearch, ...select }: EntityPickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${select.id}-search`}>{select.label}</Label>
      <PickerSearch id={select.id} search={search} onSearch={onSearch} />
      <PickerSelect {...select} />
      {select.error && (
        <p id={`${select.id}-error`} className="text-danger-text text-sm">
          {select.error}
        </p>
      )}
    </div>
  );
}
