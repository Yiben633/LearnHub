import {
  FunctionsFetchError,
  FunctionsHttpError,
  FunctionsRelayError,
  type SupabaseClient,
} from '@supabase/supabase-js';
import { z } from 'zod';

import { AppError, toAppError } from '@/services/app-error';
import { readRpc } from '@/services/rpc-result';
import type { Database, Json } from '@/types/database.types';

import { profileGroups } from './profile-fields';
import {
  storedDetails,
  type EditableRole,
  type ProfileMedia,
  type ProfileValues,
} from './profile-schema';

export const profileIdentity = z.object({
  id: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  avatarPath: z.string().nullable().optional(),
  role: z.enum(['student', 'instructor', 'admin']),
});

const privateProfile = z.object({
  id: z.string(),
  role: profileIdentity.shape.role,
  avatarPath: z.string().nullable(),
  coverPath: z.string().nullable(),
  details: storedDetails,
  stats: z.record(z.string(), z.number().int().nonnegative()),
});
export type PrivateProfile = z.infer<typeof privateProfile>;
export const personalProfileKey = (id: string, role: PrivateProfile['role']) =>
  ['account', id, 'personal-profile', role] as const;

const extensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function createPrivateProfileService(client: SupabaseClient<Database>) {
  const bucket = client.storage.from('avatars');
  return {
    readPrivateProfile: (signal: AbortSignal) =>
      readRpc(
        client.rpc('get_my_profile_details').abortSignal(signal),
        privateProfile,
      ),
    savePrivateProfile(role: EditableRole, values: ProfileValues) {
      const details: Record<string, Json> = {};
      for (const group of profileGroups[role]) {
        for (const { name } of group.fields) {
          const value = values[name]?.trim();
          details[name] = !value
            ? null
            : name === 'experience_years'
              ? Number(value)
              : value;
        }
      }
      return readRpc(
        client.rpc('save_my_profile_details', {
          p_role: role,
          p_display_name: values.displayName,
          p_details: details,
        }),
        profileIdentity,
      );
    },
    async signProfileMedia(path: string) {
      const { data, error } = await bucket.createSignedUrl(path, 300);
      if (error) throw toAppError(error);
      return data.signedUrl;
    },
    async saveProfileMedia(
      accountId: string,
      kind: ProfileMedia,
      file: File | null,
    ) {
      if (kind === 'avatar' && file) {
        const result = await client.functions.invoke<unknown>(
          'profile-avatar',
          {
            body: file,
            headers: { 'Content-Type': 'image/jpeg' },
          },
        );
        if (result.error) {
          if (result.error instanceof FunctionsFetchError)
            throw new AppError('NETWORK');
          if (result.error instanceof FunctionsRelayError)
            throw new AppError('UNAVAILABLE');
          const status =
            result.error instanceof FunctionsHttpError
              ? result.error.context.status
              : undefined;
          if (status === 422) throw new AppError('VALIDATION');
          throw toAppError(result.error, status);
        }
        const response = z.object({ path: z.string() }).safeParse(result.data);
        if (
          !response.success ||
          !response.data.path.startsWith(`${accountId}/avatar/`)
        )
          throw new AppError('INVALID_RESPONSE');
        return response.data.path;
      }
      const extension = file && extensions[file.type];
      if (file && (!extension || !file.size || file.size > 3 * 1024 * 1024)) {
        throw new AppError('VALIDATION');
      }
      const path = file
        ? `${accountId}/${kind}/${crypto.randomUUID()}.${extension}`
        : undefined;
      if (path && file) {
        const { error } = await bucket.upload(path, file, {
          contentType: file.type,
          upsert: false,
          cacheControl: '0',
        });
        if (error) throw toAppError(error);
      }
      try {
        const { previousPath } = await readRpc(
          client.rpc('set_my_profile_media', { p_kind: kind, p_path: path }),
          z.object({ previousPath: z.string().nullable() }),
        );
        if (previousPath && previousPath !== path)
          await bucket.remove([previousPath]).catch(() => {});
      } catch (error) {
        // Storage policy protects a path already committed if the response was lost.
        if (path) await bucket.remove([path]).catch(() => {});
        throw error;
      }
      return kind === 'avatar' ? null : undefined;
    },
  };
}
