import { describe, expect, it } from 'vitest';

import { profileSchema, registerSchema, resetPasswordSchema } from './schemas';

describe('account validation', () => {
  it('normalizes registration fields and excludes an external role field', () => {
    expect(
      registerSchema.parse({
        email: ' Student@GMAIL.COM ',
        password: 'example-password',
        confirmPassword: 'example-password',
        displayName: ' Học viên mẫu ',
        role: 'admin',
      }),
    ).toEqual({
      email: 'student@gmail.com',
      password: 'example-password',
      confirmPassword: 'example-password',
      displayName: 'Học viên mẫu',
    });
  });

  it('validates recovery confirmation and blocks an empty display name', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'example-password',
      confirmPassword: 'different-password',
    });
    expect(result.error?.issues[0]?.path).toEqual(['confirmPassword']);
    expect(profileSchema.safeParse({ displayName: '  ' }).success).toBe(false);
  });
});
