import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useBeforeUnload } from 'react-router';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/features/auth/auth-context';
import { toAppError } from '@/services/app-error';

import { profileGroups } from './profile-fields';
import {
  profileEditSchema,
  type EditableRole,
  type ProfileValues,
} from './profile-schema';

export function ProfileEditForm({
  role,
  values,
  onClose,
}: {
  role: EditableRole;
  values: ProfileValues;
  onClose: () => void;
}) {
  const { savePrivateProfile } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileEditSchema),
    defaultValues: values,
  });
  useEffect(() => setFocus('displayName'), [setFocus]);
  useBeforeUnload(
    useCallback(
      (event) => {
        if (isDirty || isSubmitting) event.preventDefault();
      },
      [isDirty, isSubmitting],
    ),
  );

  useEffect(() => {
    if (!isDirty && !isSubmitting) return;
    function guardLink(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element
          ? event.target.closest('a[href]')
          : null;
      if (
        !(link instanceof HTMLAnchorElement) ||
        link.target ||
        link.pathname === window.location.pathname
      )
        return;
      if (!window.confirm('Rời trang và bỏ những thay đổi chưa lưu?')) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    document.addEventListener('click', guardLink, true);
    return () => document.removeEventListener('click', guardLink, true);
  }, [isDirty, isSubmitting]);

  return (
    <form
      className="portal-panel grid gap-6 p-4 sm:p-6"
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(async (input) => {
        try {
          await savePrivateProfile(input);
          onClose();
        } catch (error) {
          setError('root', { message: toAppError(error).message });
        }
      })}
    >
      <h2 className="text-xl font-bold">Chỉnh sửa hồ sơ</h2>
      <p className="text-sm text-muted-foreground">
        Các trường ngoài tên hiển thị là tùy chọn. Để trống để xóa giá trị đã
        lưu.
      </p>
      <Field label="Tên hiển thị" error={errors.displayName?.message}>
        {(props) => (
          <Input
            {...props}
            {...register('displayName')}
            autoComplete="name"
            required
          />
        )}
      </Field>
      {profileGroups[role].map((group) => (
        <fieldset
          key={group.title}
          disabled={isSubmitting}
          className="grid min-w-0 gap-4 border-t border-border pt-4 sm:grid-cols-2"
        >
          <legend className="pr-2 font-semibold">{group.title}</legend>
          {group.fields.map(({ name, label, kind }) => (
            <Field key={name} label={label} error={errors[name]?.message}>
              {(props) =>
                kind === 'textarea' ? (
                  <textarea
                    {...props}
                    {...register(name)}
                    rows={3}
                    className="focus-ring w-full rounded-md border border-input bg-background px-3 py-2"
                  />
                ) : (
                  <Input
                    {...props}
                    {...register(name)}
                    type={kind ?? 'text'}
                    min={kind === 'number' ? 0 : undefined}
                    max={kind === 'number' ? 80 : undefined}
                  />
                )
              }
            </Field>
          ))}
        </fieldset>
      ))}
      {isDirty && (
        <p className="text-sm font-medium text-warning" role="status">
          Bạn có thay đổi chưa lưu.
        </p>
      )}
      {errors.root?.message && (
        <p className="text-sm text-danger" role="alert">
          {errors.root.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!isDirty || isSubmitting}>
          {isSubmitting ? 'Đang lưu…' : 'Lưu hồ sơ'}
        </Button>
        {isDirty && !isSubmitting ? (
          <ConfirmDialog
            trigger={
              <Button type="button" variant="outline">
                Hủy
              </Button>
            }
            title="Bỏ thay đổi?"
            description="Những thay đổi chưa lưu sẽ bị mất."
            confirmLabel="Bỏ thay đổi"
            onConfirm={onClose}
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Hủy
          </Button>
        )}
      </div>
    </form>
  );
}
