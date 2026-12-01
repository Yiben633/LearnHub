import { describe, expect, it } from 'vitest';

import { initialQuizState, quizReducer } from './quiz-reducer';

describe('quiz reducer', () => {
  it('keeps answers across navigation and replaces a single choice', () => {
    const first = quizReducer(initialQuizState, {
      type: 'choose',
      questionId: 'question-a',
      optionId: 'option-one',
    });
    const second = quizReducer(first, { type: 'move', index: 1 });
    const updated = quizReducer(second, {
      type: 'choose',
      questionId: 'question-a',
      optionId: 'option-two',
    });
    expect(updated.current).toBe(1);
    expect(updated.answers).toEqual({ 'question-a': 'option-two' });
    expect(first.answers).toEqual({ 'question-a': 'option-one' });
    expect(initialQuizState.answers).toEqual({});
  });

  it('keeps the original submission on repeated submit and ignores later answers', () => {
    const submission = {
      quizId: 'quiz',
      submissionId: 'attempt-id',
      answers: [{ questionId: 'question-a', optionId: 'option-one' }],
    };
    const frozen = quizReducer(initialQuizState, {
      type: 'freeze',
      submission,
    });
    expect(
      quizReducer(frozen, {
        type: 'freeze',
        submission: { ...submission, submissionId: 'second-id' },
      }),
    ).toBe(frozen);
    expect(
      quizReducer(frozen, {
        type: 'choose',
        questionId: 'question-a',
        optionId: 'option-two',
      }),
    ).toBe(frozen);
  });
});
