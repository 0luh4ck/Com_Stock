import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useImportForm } from '../hooks/use-import-form';
import { ImportMessages } from './import-messages';

export function ImportForm() {
  const { submit, pending, ...messages } = useImportForm();
  const input = useRef<HTMLInputElement>(null);
  const onSubmit = (event: React.SyntheticEvent) => {
    event.preventDefault();
    const file = input.current?.files?.[0];
    if (file) void submit(file);
  };
  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      <Label htmlFor="catalogue-file">Fichier du catalogue (.csv ou .xlsx, 20 Mo au plus)</Label>
      <Input id="catalogue-file" ref={input} type="file" accept=".csv,.xlsx" required />
      <Button type="submit" disabled={pending} className="h-11 self-start">
        Importer
      </Button>
      <ImportMessages {...messages} />
    </form>
  );
}
