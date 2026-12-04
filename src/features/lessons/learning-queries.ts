import { queryOptions } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-context';

import {
  createLearningService,
  learningKeys,
} from './services/learning-service';

export function useStudentId() {
  const { state } = useAuth();
  if (state.status !== 'authenticated' || state.profile.role !== 'student')
    throw new Error('Student route guard is missing');
  return state.user.id;
}

export const learningQueries = {
  dashboard: (account: string) =>
    queryOptions({
      queryKey: learningKeys.dashboard(account),
      queryFn: ({ signal }) => createLearningService().getDashboard(signal),
      retry: false,
    }),
  courses: (account: string, page: number) =>
    queryOptions({
      queryKey: learningKeys.library(account, { page }),
      queryFn: ({ signal }) =>
        createLearningService().listCourses({ page }, signal),
      retry: false,
    }),
  lesson: (account: string, course: string, lesson: string) =>
    queryOptions({
      queryKey: learningKeys.lesson(account, course, lesson),
      queryFn: ({ signal }) =>
        createLearningService().getLesson(course, lesson, signal),
      retry: false,
    }),
  media: (account: string, course: string, lesson: string) =>
    queryOptions({
      queryKey: learningKeys.media(account, course, lesson),
      queryFn: ({ signal }) =>
        createLearningService().signMedia(course, lesson, signal),
      staleTime: Infinity,
      gcTime: 0,
      retry: false,
    }),
  quiz: (account: string, quiz: string) =>
    queryOptions({
      queryKey: learningKeys.quiz(account, quiz),
      queryFn: ({ signal }) => createLearningService().getQuiz(quiz, signal),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: false,
    }),
  attempts: (account: string, page: number) =>
    queryOptions({
      queryKey: learningKeys.results(account, { page }),
      queryFn: ({ signal }) =>
        createLearningService().listResults({ page }, signal),
      retry: false,
    }),
  attempt: (account: string, attempt: string) =>
    queryOptions({
      queryKey: learningKeys.result(account, attempt),
      queryFn: ({ signal }) =>
        createLearningService().getResult(attempt, signal),
      retry: false,
    }),
};
