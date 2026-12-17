import { ImportErrors } from './import-errors';

interface ImportMessagesProps {
  readonly problem: string | null;
  readonly details: readonly unknown[];
  readonly imported: number | null;
}

export function ImportMessages({ problem, details, imported }: ImportMessagesProps) {
  return (
    <>
      {problem && (
        <p role="alert" className="text-danger-text text-sm">
          {problem}
        </p>
      )}
      {imported !== null && (
        <p role="status" className="text-sm">
          {imported} produits importés.
        </p>
      )}
      <ImportErrors details={details} />
    </>
  );
}
