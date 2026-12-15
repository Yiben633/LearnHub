import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useId, useLayoutEffect, useReducer, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { EmptyState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import { isCourseId } from '@/features/courses/course-path';

import {
  LearningError,
  LearningLoading,
  LearningNotFound,
} from '../learning-feedback';
import {
  resultPath,
  studentCoursesPath,
  studentResultsPath,
} from '../learning-paths';
import { learningQueries, useStudentId } from '../learning-queries';
import { initialQuizState, quizReducer } from '../quiz-reducer';
import {
  createLearningService,
  learningKeys,
  type LearningQuiz,
  type QuizSubmission,
} from '../services/learning-service';

function QuizForm({ account, quiz }: { account: string; quiz: LearningQuiz }) {
  const [{ answers, current, submission }, dispatch] = useReducer(
    quizReducer,
    initialQuizState,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const previousQuestion = useRef(current);
  useLayoutEffect(() => {
    if (previousQuestion.current === current) return;
    previousQuestion.current = current;
    heading.current?.focus();
  }, [current]);
  const sending = useRef(false);
  const groupName = useId();
  const client = useQueryClient();
  const navigate = useNavigate();
  const submit = useMutation({
    mutationKey: [...learningKeys.account(account), 'submit', quiz.id],
    mutationFn: (input: QuizSubmission) =>
      createLearningService().submitQuiz(input),
    networkMode: 'always',
    gcTime: 0,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: learningKeys.dashboard(account) }),
        client.invalidateQueries({
          queryKey: [...learningKeys.account(account), 'results'],
        }),
      ]),
    onSettled: () => {
      sending.current = false;
    },
  });
  const question = quiz.questions[current];
  const count = quiz.questions.length;
  const answered = quiz.questions.filter(({ id }) => answers[id]).length;
  const ready = count > 0 && count === answered;

  function move(index: number) {
    dispatch({ type: 'move', index });
  }

  function send() {
    if (sending.current || !ready) return;
    const payload = submission ?? {
      quizId: quiz.id,
      submissionId: crypto.randomUUID(),
      answers: quiz.questions.flatMap(({ id }) => {
        const optionId = answers[id];
        return optionId ? [{ questionId: id, optionId }] : [];
      }),
    };
    sending.current = true;
    dispatch({ type: 'freeze', submission: payload });
    submit.mutate(payload, {
      onSuccess: (attempt) =>
        void navigate(resultPath(attempt.id), { replace: true }),
    });
  }

  return (
    <article className="grid max-w-4xl gap-5">
      <header className="learning-banner grid gap-2 p-4 sm:p-6">
        <Link
          to={studentCoursesPath}
          className="focus-ring w-fit rounded-md text-sm font-semibold text-primary hover:underline"
        >
          ← Khóa học của tôi
        </Link>
        <h1 className="text-3xl font-bold tracking-tight wrap-anywhere">
          {quiz.title}
        </h1>
        <p className="text-muted-foreground">
          Chọn một đáp án cho mỗi câu. Điểm đạt từ {quiz.passingScore}%.
        </p>
      </header>
      {!question ||
      quiz.questions.some(({ options }) => options.length === 0) ? (
        <EmptyState
          title="Quiz chưa khả dụng"
          description="Quiz cần có câu hỏi và các lựa chọn hợp lệ."
          action={
            <Button asChild variant="outline">
              <Link to={studentCoursesPath}>Về khóa học của tôi</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="lms-panel grid gap-3 p-4 sm:p-6">
            <p role="status" className="text-sm font-medium">
              Đã trả lời {answered}/{count} câu
            </p>
            <progress
              aria-label="Tiến độ trả lời quiz"
              className="course-progress h-2 w-full accent-primary"
              value={answered}
              max={count}
            />
            <nav aria-label="Chọn câu hỏi" className="flex flex-wrap gap-2">
              {quiz.questions.map(({ id }, index) => (
                <Button
                  key={id}
                  size="icon"
                  variant={index === current ? 'default' : 'outline'}
                  aria-label={`Câu ${index + 1}, ${answers[id] ? 'đã trả lời' : 'chưa trả lời'}`}
                  aria-current={index === current ? 'step' : undefined}
                  onClick={() => move(index)}
                >
                  {index + 1}
                </Button>
              ))}
            </nav>
          </div>
          <section className="lms-panel grid gap-4 p-4 sm:p-6">
            <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold">
              Câu {current + 1}/{count}
            </h2>
            <fieldset
              disabled={Boolean(submission)}
              className="grid min-w-0 gap-2"
            >
              <legend className="mb-3 w-full font-medium wrap-anywhere">
                {question.text}
              </legend>
              {question.options.map((option) => (
                <label
                  key={option.id}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border bg-canvas px-3 py-2 text-sm has-checked:border-primary has-checked:bg-accent has-disabled:cursor-default"
                >
                  <input
                    type="radio"
                    className="focus-ring size-4 shrink-0 accent-primary"
                    name={groupName}
                    value={option.id}
                    checked={answers[question.id] === option.id}
                    onChange={() =>
                      dispatch({
                        type: 'choose',
                        questionId: question.id,
                        optionId: option.id,
                      })
                    }
                  />
                  <span className="min-w-0 wrap-anywhere">{option.text}</span>
                </label>
              ))}
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={current === 0}
                onClick={() => move(current - 1)}
              >
                Câu trước
              </Button>
              <Button
                variant="outline"
                disabled={current === count - 1}
                onClick={() => move(current + 1)}
              >
                Câu tiếp theo
              </Button>
            </div>
          </section>
          <div className="grid justify-items-start gap-2">
            {!ready && (
              <p className="text-sm text-muted-foreground">
                Trả lời tất cả các câu trước khi nộp.
              </p>
            )}
            <ConfirmDialog
              trigger={
                <Button
                  disabled={!ready || Boolean(submission) || submit.isPending}
                >
                  Nộp bài
                </Button>
              }
              title="Xác nhận nộp quiz"
              description="Kết quả sẽ được chấm và lưu sau khi xác nhận."
              confirmLabel="Xác nhận nộp"
              onConfirm={send}
            />
            {submit.isPending && <p role="status">Đang gửi bài…</p>}
            {submit.isError && (
              <>
                <p role="alert" className="text-sm text-danger">
                  {submit.error.message}
                </p>
                <p className="text-sm text-muted-foreground">
                  Các lựa chọn đã khóa cho lần nộp này. Bạn có thể gửi lại cùng
                  bài hoặc kiểm tra lịch sử.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={send}>Gửi lại lần nộp này</Button>
                  <Button asChild variant="outline">
                    <Link to={studentResultsPath}>Kiểm tra lịch sử</Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </article>
  );
}

function AuthorizedQuiz({ id }: { id: string }) {
  const account = useStudentId();
  const query = useQuery(learningQueries.quiz(account, id));
  if (query.isPending) return <LearningLoading />;
  if (query.isError)
    return (
      <LearningError error={query.error} retry={() => void query.refetch()} />
    );
  return <QuizForm account={account} quiz={query.data} />;
}

export function QuizPage() {
  const { quizId } = useParams();
  if (!isCourseId(quizId)) return <LearningNotFound />;
  return <AuthorizedQuiz key={quizId} id={quizId.toLowerCase()} />;
}
