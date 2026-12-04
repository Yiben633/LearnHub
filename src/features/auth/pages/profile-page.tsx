import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { useAuth } from '../auth-context';
import { profileSchema } from '../schemas';
import { formErrorMessage } from './form-error';

export function ProfilePage() {
  const { state, updateProfile } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName:
        state.status === 'authenticated' ? state.profile.displayName : '',
    },
  });
  if (state.status !== 'authenticated') return null;

  return (
    <PageIntro
      title="Hồ sơ cá nhân"
      description="Cập nhật tên hiển thị của bạn trên LearnHub."
    >
      <form
        className="grid w-full max-w-md gap-4"
        noValidate
        onSubmit={handleSubmit(async ({ displayName }) => {
          try {
            const profile = await updateProfile(displayName);
            reset({ displayName: profile.displayName });
          } catch (error) {
            setError('root', { message: formErrorMessage(error) });
          }
        })}
        aria-busy={isSubmitting}
      >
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
        <Field label="Email" hint="Email đăng nhập chỉ đọc.">
          {(props) => (
            <Input
              {...props}
              type="email"
              value={state.user.email ?? ''}
              readOnly
            />
          )}
        </Field>
        {errors.root?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" disabled={!isDirty || isSubmitting}>
          {isSubmitting ? 'Đang lưu…' : 'Lưu hồ sơ'}
        </Button>
      </form>
    </PageIntro>
  );
}
