import type { z } from 'zod';
import type { ActionSpec } from '@/features/actions/api/action-types';
import { ActionPanel } from '@/features/actions/components/action-panel';
import { DataTable, type Column } from '@/components/data/data-table';
import { Pager } from '@/components/data/pager';
import { SearchBox } from '@/components/data/search-box';
import { useResourceList } from '@/hooks/use-resource-list';

export interface ResourceConfig<Item extends z.ZodType> {
  readonly title: string;
  readonly path: string;
  readonly itemSchema: Item;
  readonly columns: readonly Column<z.infer<Item>>[];
  readonly rowKey: (row: z.infer<Item>) => string;
  readonly emptyText: string;
  readonly searchLabel?: string;
  readonly actions?: readonly ActionSpec[];
}

type ListState = ReturnType<typeof useResourceList>;

function ResourceSearch({
  label,
  list,
}: {
  readonly label?: string | undefined;
  readonly list: ListState;
}) {
  if (!label) return null;
  return <SearchBox label={label} value={list.q} onChange={list.changeSearch} />;
}

export function ResourcePage<Item extends z.ZodType>({ config }: { config: ResourceConfig<Item> }) {
  const list = useResourceList(config.path, config.itemSchema, !!config.searchLabel);
  const total = list.data?.total ?? 0;
  return (
    <>
      <h1 className="text-2xl">{config.title}</h1>
      <div className="mt-4 flex flex-col gap-4">
        <ResourceSearch label={config.searchLabel} list={list} />
        {list.isError && <p className="text-danger-text text-sm">Chargement impossible.</p>}
        <DataTable {...config} rows={list.data?.items ?? []} />
        <Pager page={list.page} pageSize={list.pageSize} total={total} onPage={list.setPage} />
      </div>
      <ActionPanel actions={config.actions ?? []} />
    </>
  );
}
