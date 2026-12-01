import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import {
  createLearningService,
  learningKeys,
} from '@/features/lessons/services/learning-service';
import { AppError } from '@/services/app-error';

import { catalogKeys } from '../services/catalog-service';

export function useCourseEnrollment(accountId: string, courseId: string) {
  const submitting = useRef(false);
  const client = useQueryClient();
  const queryKey = learningKeys.enrollment(accountId, courseId);
  const lookup = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      createLearningService().getEnrollment(courseId, signal),
    retry: false,
  });
  const enroll = useMutation({
    mutationKey: [...learningKeys.account(accountId), 'enroll', courseId],
    mutationFn: () => createLearningService().enroll(courseId),
    networkMode: 'always',
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({
          queryKey: learningKeys.account(accountId),
        }),
        client.invalidateQueries({ queryKey: catalogKeys.detail(courseId) }),
      ]),
    onError: (error) => {
      if (error instanceof AppError && error.code === 'NOT_FOUND') {
        return client.invalidateQueries({ queryKey: catalogKeys.all });
      }
    },
    onSettled: () => {
      submitting.current = false;
    },
  });

  function startEnrollment() {
    if (submitting.current) return;
    submitting.current = true;
    enroll.mutate();
  }

  return { lookup, enroll, startEnrollment };
}
