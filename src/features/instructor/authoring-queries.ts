import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-context';
import {
  authoringKeys,
  createAuthoringService,
  type OwnedCourseFilters,
} from '@/features/courses/services/authoring-service';

export function useInstructorId() {
  const { state } = useAuth();
  if (state.status !== 'authenticated' || state.profile.role !== 'instructor')
    throw new Error('Instructor route guard is missing');
  return state.user.id;
}

export const instructorQueries = {
  courses: (account: string, filters: OwnedCourseFilters) =>
    queryOptions({
      queryKey: authoringKeys.courses(account, filters),
      queryFn: () => createAuthoringService().listCourses(filters),
      retry: false,
    }),
  dashboard: (account: string) =>
    queryOptions({
      queryKey: authoringKeys.dashboard(account),
      queryFn: () => createAuthoringService().getDashboard(),
      retry: false,
    }),
  course: (account: string, id: string) =>
    queryOptions({
      queryKey: authoringKeys.course(account, id),
      queryFn: () => createAuthoringService().getCourse(id),
      retry: false,
    }),
  categories: (account: string) =>
    queryOptions({
      queryKey: authoringKeys.categories(account),
      queryFn: () => createAuthoringService().listCategories(),
      retry: false,
    }),
  quiz: (account: string, id: string) =>
    queryOptions({
      queryKey: authoringKeys.quiz(account, id),
      queryFn: ({ signal }) => createAuthoringService().getQuiz(id, signal),
      gcTime: 0,
      retry: false,
    }),
  learners: (account: string, id: string, page: number) =>
    queryOptions({
      queryKey: authoringKeys.learners(account, id, { page }),
      queryFn: () => createAuthoringService().listLearners(id, { page }),
      retry: false,
    }),
  attempts: (account: string, id: string, page: number) =>
    queryOptions({
      queryKey: authoringKeys.attempts(account, id, undefined, { page }),
      queryFn: () => createAuthoringService().listAttempts(id, { page }),
      retry: false,
    }),
};

export function useAuthoringMutation<T, Result>(
  account: string,
  id: string,
  operation: string,
  mutationFn: (value: T) => Promise<Result>,
) {
  const client = useQueryClient();
  const base = authoringKeys.account(account);
  return useMutation({
    mutationKey: [...base, operation, id],
    mutationFn,
    networkMode: 'always',
    gcTime: 0,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: [...base, 'courses'] }),
        client.invalidateQueries({
          queryKey: authoringKeys.dashboard(account),
        }),
        client.invalidateQueries({
          queryKey: authoringKeys.course(account, id),
        }),
        ...(operation === 'save-quiz' || operation === 'delete-quiz'
          ? [
              client.invalidateQueries({
                queryKey: authoringKeys.quiz(account, id),
              }),
            ]
          : []),
      ]);
      if (operation === 'submit')
        client.removeQueries({ queryKey: authoringKeys.quiz(account, id) });
    },
  });
}
