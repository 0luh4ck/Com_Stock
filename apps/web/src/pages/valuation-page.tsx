import { ExportButtons } from '@/features/valuation/components/export-buttons';

export function ValuationPage() {
  return (
    <>
      <h1 className="text-2xl">Valorisation et rapports</h1>
      <p className="text-muted-foreground mt-1 mb-6 text-sm">
        État de valorisation du stock courant, au coût moyen ou par couches selon le paramètre
        retenu.
      </p>
      <ExportButtons />
    </>
  );
}
