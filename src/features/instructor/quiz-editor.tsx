import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import type { z } from 'zod';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { EmptyState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  createAuthoringService,
  type EditableQuiz,
  type OwnedCourse,
} from '@/features/courses/services/authoring-service';

import { instructorQueries, useAuthoringMutation } from './authoring-queries';
import { quizEditorSchema } from './authoring-schemas';
import { AuthoringError, AuthoringLoading } from './authoring-ui';

type Question = EditableQuiz['questions'][number];
function newOption() {
  return { id: crypto.randomUUID(), text: '' };
}

function quizValidationMessage(error: z.ZodError) {
  const issue = error.issues[0];
  if (!issue) return 'Dữ liệu quiz chưa hợp lệ.';
  const field = issue.path[0];
  if (field === 'title') return issue.message;
  if (field === 'passingScore')
    return 'Ngưỡng đạt phải là số nguyên từ 0 đến 100.';
  const index = issue.path[1];
  if (typeof index !== 'number') return 'Quiz cần từ 1 đến 50 câu hỏi.';
  return `Câu ${index + 1} cần nội dung, 2–6 lựa chọn có nội dung và đúng một đáp án. Tiêu đề câu tối đa 1.000 ký tự, lựa chọn tối đa 500 ký tự.`;
}

function QuizForm({
  account,
  id,
  initial,
}: {
  account: string;
  id: string;
  initial: EditableQuiz | null;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [score, setScore] = useState(String(initial?.passingScore ?? 70));
  const [questions, setQuestions] = useState<Question[]>(
    initial?.questions ?? [],
  );
  const [validation, setValidation] = useState('');
  const save = useAuthoringMutation(
    account,
    id,
    'save-quiz',
    (value: z.infer<typeof quizEditorSchema>) =>
      createAuthoringService().saveQuiz(id, value),
  );
  const remove = useAuthoringMutation(account, id, 'delete-quiz', () =>
    createAuthoringService().deleteQuiz(id),
  );
  const busy = save.isPending || remove.isPending;

  function update(id: string, change: (question: Question) => Question) {
    setQuestions((previous) =>
      previous.map((question) =>
        question.id === id ? change(question) : question,
      ),
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const parsed = quizEditorSchema.safeParse({
      title,
      passingScore: score.trim() ? Number(score) : NaN,
      questions,
    });
    if (!parsed.success) {
      setValidation(quizValidationMessage(parsed.error));
      return;
    }
    setValidation('');
    remove.reset();
    save.mutate(parsed.data);
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4" aria-busy={busy}>
      <div className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <Field label="Tiêu đề quiz">
          {(props) => (
            <Input
              {...props}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
            />
          )}
        </Field>
        <Field label="Ngưỡng đạt (%)" hint="Số nguyên từ 0 đến 100.">
          {(props) => (
            <Input
              {...props}
              inputMode="numeric"
              type="number"
              min={0}
              max={100}
              step={1}
              value={score}
              onChange={(event) => setScore(event.target.value)}
              required
            />
          )}
        </Field>
      </div>
      {questions.map((question, index) => (
        <fieldset
          key={question.id}
          className="grid min-w-0 gap-3 rounded-xl border border-border bg-background p-4"
          disabled={busy}
        >
          <legend className="px-1 text-lg font-semibold">
            Câu {index + 1}
          </legend>
          <Field label={`Nội dung câu ${index + 1}`}>
            {(props) => (
              <Input
                {...props}
                value={question.text}
                maxLength={1000}
                onChange={(event) =>
                  update(question.id, (item) => ({
                    ...item,
                    text: event.target.value,
                  }))
                }
                required
              />
            )}
          </Field>
          <div
            role="radiogroup"
            aria-label={`Đáp án đúng câu ${index + 1}`}
            className="grid gap-3"
          >
            {question.options.map((option, optionIndex) => (
              <div
                key={option.id}
                className="grid gap-2 rounded-lg bg-muted/55 p-3 sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <Field label={`Lựa chọn ${optionIndex + 1} câu ${index + 1}`}>
                  {(props) => (
                    <Input
                      {...props}
                      value={option.text}
                      maxLength={500}
                      onChange={(event) =>
                        update(question.id, (item) => ({
                          ...item,
                          options: item.options.map((existing) =>
                            existing.id === option.id
                              ? { ...existing, text: event.target.value }
                              : existing,
                          ),
                        }))
                      }
                      required
                    />
                  )}
                </Field>
                <div className="flex flex-wrap items-center gap-2 self-end">
                  <label className="flex min-h-11 items-center gap-2 px-1 text-sm">
                    <input
                      type="radio"
                      name={`correct-${question.id}`}
                      aria-label={`Đáp án đúng: lựa chọn ${optionIndex + 1} câu ${index + 1}`}
                      checked={question.correctOptionId === option.id}
                      onChange={() =>
                        update(question.id, (item) => ({
                          ...item,
                          correctOptionId: option.id,
                        }))
                      }
                    />{' '}
                    Đáp án đúng
                  </label>
                  <Button
                    variant="outline"
                    disabled={question.options.length <= 2}
                    onClick={() =>
                      update(question.id, (item) => ({
                        ...item,
                        options: item.options.filter(
                          ({ id }) => id !== option.id,
                        ),
                        correctOptionId:
                          item.correctOptionId === option.id
                            ? ''
                            : item.correctOptionId,
                      }))
                    }
                    aria-label={`Xóa lựa chọn ${optionIndex + 1} câu ${index + 1}`}
                  >
                    Xóa lựa chọn
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={question.options.length === 6}
              onClick={() =>
                update(question.id, (item) => ({
                  ...item,
                  options: [...item.options, newOption()],
                }))
              }
            >
              Thêm lựa chọn
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                setQuestions((previous) =>
                  previous.filter(({ id }) => id !== question.id),
                )
              }
            >
              Xóa câu {index + 1}
            </Button>
          </div>
        </fieldset>
      ))}
      {validation && (
        <p role="alert" className="text-sm text-danger">
          {validation}
        </p>
      )}
      {(save.error || remove.error) && (
        <p role="alert" className="text-sm text-danger">
          {(save.error || remove.error)?.message}
        </p>
      )}
      {save.isSuccess && (
        <p role="status" className="text-sm text-success">
          Đã lưu quiz.
        </p>
      )}
      {remove.isSuccess && (
        <p role="status" className="text-sm text-success">
          Đã xóa quiz.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={busy || questions.length === 50}
          onClick={() =>
            setQuestions((previous) => [
              ...previous,
              {
                id: crypto.randomUUID(),
                text: '',
                options: [newOption(), newOption()],
                correctOptionId: '',
              },
            ])
          }
        >
          Thêm câu hỏi
        </Button>
        <Button type="submit" disabled={busy}>
          {save.isPending ? 'Đang lưu…' : 'Lưu quiz'}
        </Button>
        {initial && (
          <ConfirmDialog
            trigger={
              <Button disabled={busy} variant="outline">
                Xóa quiz
              </Button>
            }
            title="Xóa quiz?"
            description="Toàn bộ câu hỏi và lựa chọn của quiz nháp này sẽ bị xóa."
            confirmLabel="Xóa quiz"
            onConfirm={() =>
              remove.mutate(undefined, {
                onSuccess: () => {
                  setTitle('');
                  setScore('70');
                  setQuestions([]);
                  setValidation('');
                  save.reset();
                },
              })
            }
          />
        )}
      </div>
    </form>
  );
}

function EditableQuizPanel({ account, id }: { account: string; id: string }) {
  const quiz = useQuery(instructorQueries.quiz(account, id));
  if (quiz.isPending) return <AuthoringLoading />;
  if (quiz.isError)
    return (
      <AuthoringError error={quiz.error} retry={() => void quiz.refetch()} />
    );
  return <QuizForm account={account} id={id} initial={quiz.data} />;
}

export function QuizEditor({
  account,
  course,
  editable,
}: {
  account: string;
  course: OwnedCourse;
  editable: boolean;
}) {
  if (editable) return <EditableQuizPanel account={account} id={course.id} />;
  if (!course.quiz)
    return (
      <EmptyState
        title="Chưa có quiz"
        description="Khóa học này không kèm quiz."
      />
    );
  return (
    <section className="grid gap-3 rounded-xl border border-border bg-background p-4">
      <h2 className="text-xl font-semibold wrap-anywhere">
        {course.quiz.title}
      </h2>
      <p className="text-sm text-muted-foreground">
        Ngưỡng đạt {course.quiz.passingScore}%
      </p>
      <ol className="grid list-decimal gap-3 ps-6">
        {course.quiz.questions.map((question) => (
          <li key={question.id} className="wrap-anywhere">
            <strong>{question.text}</strong>
            <ul className="list-disc ps-5">
              {question.options.map(({ id, text }) => (
                <li key={id}>{text}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
