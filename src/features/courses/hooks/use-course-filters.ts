import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';

import { isCourseId } from '../course-path';
import type { CatalogFilters } from '../services/catalog-service';
import { useDebounce } from './use-debounce';

type FilterName = 'category' | 'level' | 'sort';
const queryLimit = 100;

function limitQuery(value: string) {
  return Array.from(value).slice(0, queryLimit).join('');
}

function normalizeQuery(value: string) {
  return limitQuery(value.replaceAll('\0', '').trim()).trimEnd();
}

export function readCourseFilters(params: URLSearchParams): CatalogFilters {
  const category = params.get('category');
  const level = params.get('level');
  const page = params.get('page') ?? '';
  const pageNumber = Number(page);

  return {
    query: normalizeQuery(params.get('q') ?? '') || undefined,
    categoryId: isCourseId(category) ? category.toLowerCase() : undefined,
    level:
      level === 'beginner' || level === 'intermediate' || level === 'advanced'
        ? level
        : undefined,
    sort: params.get('sort') === 'title_asc' ? 'title_asc' : 'newest',
    page:
      /^[1-9][0-9]*$/.test(page) && pageNumber <= 2_147_483_647
        ? pageNumber
        : 1,
    pageSize: 12,
  };
}

function writeSearch(params: URLSearchParams, value: string) {
  if (value) params.set('q', value);
  else params.delete('q');
  params.delete('page');
}

export function useCourseFilters() {
  const [params, setParams] = useSearchParams();
  const { key } = useLocation();
  const filters = readCourseFilters(params);
  const [draft, setDraft] = useState<{ source: string; value: string }>();
  if (draft && draft.source !== key) setDraft(undefined);
  const debounced = useDebounce(draft, 350);
  const query = filters.query ?? '';
  const searchText = draft?.source === key ? draft.value : query;

  useEffect(() => {
    if (!draft || debounced !== draft || draft.source !== key) return;
    const settled = normalizeQuery(draft.value);
    if (settled === query) return;
    const next = new URLSearchParams(params);
    writeSearch(next, settled);
    setParams(next, { replace: true, preventScrollReset: true });
  }, [debounced, draft, key, params, query, setParams]);

  function updateFilter(name: FilterName, value: string) {
    const next = new URLSearchParams(params);
    writeSearch(next, normalizeQuery(searchText));
    if (value && value !== 'newest') next.set(name, value);
    else next.delete(name);
    setParams(next, { preventScrollReset: true });
  }

  function goToPage(page: number) {
    const next = new URLSearchParams(params);
    const pendingQuery = normalizeQuery(searchText);
    if (pendingQuery !== query) writeSearch(next, pendingQuery);
    else if (page > 1) next.set('page', String(page));
    else next.delete('page');
    setParams(next, { preventScrollReset: true });
  }

  function clearFilters() {
    setDraft(undefined);
    const next = new URLSearchParams(params);
    for (const name of ['q', 'category', 'level', 'sort', 'page'])
      next.delete(name);
    setParams(next, { preventScrollReset: true });
  }

  return {
    filters,
    searchText,
    setSearchText: (value: string) =>
      setDraft({ source: key, value: limitQuery(value.replaceAll('\0', '')) }),
    updateFilter,
    goToPage,
    clearFilters,
  };
}
