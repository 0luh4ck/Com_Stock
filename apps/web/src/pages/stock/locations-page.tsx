import { Pager } from '@/components/data/pager';
import { SearchBox } from '@/components/data/search-box';
import { useLocations } from '@/features/locations/api/locations-api';
import { LocationsTable } from '@/features/locations/components/locations-table';
import { useListSearch } from '@/hooks/use-list-search';

export function LocationsPage() {
  const { q, page, setPage, changeSearch, pageSize } = useListSearch();
  const { data, isError } = useLocations({ q, page, pageSize });
  return (
    <>
      <h1 className="text-2xl">Emplacements</h1>
      <div className="mt-4 flex flex-col gap-4">
        <SearchBox label="Rechercher par code ou nom" value={q} onChange={changeSearch} />
        {isError && <p className="text-danger-text text-sm">Chargement impossible.</p>}
        <LocationsTable items={data?.items ?? []} />
        <Pager page={page} pageSize={pageSize} total={data?.total ?? 0} onPage={setPage} />
      </div>
    </>
  );
}
