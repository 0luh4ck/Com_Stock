import { Pager } from '@/components/data/pager';
import { SearchBox } from '@/components/data/search-box';
import { useProducts } from '@/features/products/api/products-api';
import { ProductsTable } from '@/features/products/components/products-table';
import { useListSearch } from '@/hooks/use-list-search';

export function ProductsPage() {
  const { q, page, setPage, changeSearch, pageSize } = useListSearch();
  const { data, isError } = useProducts({ q, page, pageSize });
  return (
    <>
      <h1 className="text-2xl">Produits</h1>
      <div className="mt-4 flex flex-col gap-4">
        <SearchBox
          label="Rechercher par SKU, nom ou code-barres"
          value={q}
          onChange={changeSearch}
        />
        {isError && <p className="text-danger-text text-sm">Chargement impossible.</p>}
        <ProductsTable items={data?.items ?? []} />
        <Pager page={page} pageSize={pageSize} total={data?.total ?? 0} onPage={setPage} />
      </div>
    </>
  );
}
