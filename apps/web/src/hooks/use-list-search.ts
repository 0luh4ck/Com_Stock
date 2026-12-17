import { useState } from 'react';

export const LIST_PAGE_SIZE = 50;

export function useListSearch() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const changeSearch = (value: string) => {
    setQ(value);
    setPage(1);
  };
  return { q, page, setPage, changeSearch, pageSize: LIST_PAGE_SIZE };
}
