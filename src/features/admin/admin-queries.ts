import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-context';
import { catalogKeys } from '@/features/courses/services/catalog-service';
import {
  adminKeys,
  createAdminService,
  type ReviewFilter,
  type UserFilter,
} from '@/features/users/services/admin-service';

import { useAdminNotice } from './admin-notice';

export function useAdminId() {
  const { state } = useAuth();
  if (state.status !== 'authenticated' || state.profile.role !== 'admin')
    throw new Error('Admin route guard is missing');
  return state.user.id;
}

export const adminQueries = {
  dashboard: (account: string) =>
    queryOptions({
      queryKey: adminKeys.dashboard(account),
      queryFn: () => createAdminService().getDashboard(),
      retry: false,
    }),
  users: (account: string, filters: UserFilter) =>
    queryOptions({
      queryKey: adminKeys.users(account, filters),
      queryFn: () => createAdminService().listUsers(filters),
      retry: false,
    }),
  courses: (account: string, filters: ReviewFilter) =>
    queryOptions({
      queryKey: adminKeys.reviews(account, filters),
      queryFn: () => createAdminService().listReviews(filters),
      retry: false,
    }),
  review: (account: string, id: string) =>
    queryOptions({
      queryKey: adminKeys.review(account, id),
      queryFn: ({ signal }) => createAdminService().getReview(id, signal),
      retry: false,
    }),
  categories: (account: string, page: number) =>
    queryOptions({
      queryKey: adminKeys.categories(account, { page }),
      queryFn: () => createAdminService().listCategories({ page }),
      retry: false,
    }),
};

export function useAdminMutation<Input, Result>(
  account: string,
  feature: 'users' | 'categories' | 'reviews' | 'registration-requests',
  mutationFn: (input: Input) => Promise<Result>,
  success: string,
  reviewId?: string,
) {
  const client = useQueryClient();
  const notify = useAdminNotice();
  const scope = adminKeys.account(account);
  return useMutation({
    mutationKey: [...scope, 'mutate', feature],
    mutationFn,
    networkMode: 'always',
    gcTime: 0,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: [...scope, feature] }),
        client.invalidateQueries({ queryKey: adminKeys.dashboard(account) }),
        ...(reviewId
          ? [
              client.invalidateQueries({
                queryKey: adminKeys.review(account, reviewId),
              }),
            ]
          : []),
        ...(feature === 'registration-requests'
          ? [client.invalidateQueries({ queryKey: [...scope, 'users'] })]
          : []),
        ...(feature === 'users' || feature === 'registration-requests'
          ? []
          : [client.invalidateQueries({ queryKey: catalogKeys.all })]),
      ]);
      notify(success);
    },
  });
}
