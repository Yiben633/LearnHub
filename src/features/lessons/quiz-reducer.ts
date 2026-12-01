import type { QuizSubmission } from './services/learning-service';

interface QuizState {
  answers: Record<string, string>;
  current: number;
  submission?: QuizSubmission;
}

type QuizAction =
  | { type: 'choose'; questionId: string; optionId: string }
  | { type: 'move'; index: number }
  | { type: 'freeze'; submission: QuizSubmission };

export const initialQuizState: QuizState = { answers: {}, current: 0 };

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'choose':
      if (state.submission) return state;
      return {
        ...state,
        answers: { ...state.answers, [action.questionId]: action.optionId },
      };
    case 'move':
      return { ...state, current: action.index };
    case 'freeze':
      return state.submission
        ? state
        : { ...state, submission: action.submission };
  }
}
