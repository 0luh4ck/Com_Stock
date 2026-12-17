import { IMPORT_MAX_BYTES } from '@stock/shared';
import { useState } from 'react';
import { ApiError } from '@/lib/api/api-error';
import { useImportCatalogue } from '../api/imports-api';

const EXTENSION = /\.(csv|xlsx)$/i;

function checkFile(file: File): string | null {
  if (!EXTENSION.test(file.name)) return 'Choisissez un fichier .csv ou .xlsx.';
  return file.size > IMPORT_MAX_BYTES ? 'Le fichier dépasse 20 Mo.' : null;
}

export function useImportForm() {
  const importer = useImportCatalogue();
  const [problem, setProblem] = useState<string | null>(null);
  const [details, setDetails] = useState<readonly unknown[]>([]);
  const [imported, setImported] = useState<number | null>(null);
  const submit = async (file: File) => {
    setImported(null);
    setDetails([]);
    setProblem(checkFile(file));
    if (checkFile(file) !== null) return;
    try {
      setImported((await importer.mutateAsync(file)).imported);
    } catch (error: unknown) {
      setProblem(error instanceof ApiError ? error.message : 'Import impossible.');
      setDetails(error instanceof ApiError ? error.details : []);
    }
  };
  return { submit, problem, details, imported, pending: importer.isPending };
}
