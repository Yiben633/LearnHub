import { useQuery } from '@tanstack/react-query';

import { isCourseId } from '../course-path';
import {
  catalogKeys,
  createCatalogService,
  type CatalogFilters,
} from '../services/catalog-service';

export function useCatalogCategories() {
  return useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: ({ signal }) => createCatalogService().listCategories(signal),
    staleTime: 60_000,
    retry: false,
  });
}

export function useCatalogCourses(filters: CatalogFilters) {
  return useQuery({
    queryKey: catalogKeys.courses(filters),
    queryFn: ({ signal }) =>
      createCatalogService().listCourses(filters, signal),
    staleTime: 30_000,
    retry: false,
  });
}

export function useCatalogDetail(courseId: string) {
  return useQuery({
    queryKey: catalogKeys.detail(courseId),
    queryFn: ({ signal }) => createCatalogService().getCourse(courseId, signal),
    enabled: isCourseId(courseId),
    retry: false,
  });
}
