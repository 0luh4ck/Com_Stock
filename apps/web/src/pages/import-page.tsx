import { ImportForm } from '@/features/imports/components/import-form';

export function ImportPage() {
  return (
    <>
      <h1 className="text-2xl">Import du catalogue</h1>
      <p className="text-muted-foreground mt-1 mb-6 text-sm">
        Colonnes : sku, name, unit (obligatoires), barcode, minStock, vatRate (fraction, 0.18 pour
        18 %). Le fichier est refusé en entier à la première erreur.
      </p>
      <ImportForm />
    </>
  );
}
