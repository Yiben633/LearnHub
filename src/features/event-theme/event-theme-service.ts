import { AppError, toAppError } from '@/services/app-error';
import { getSupabaseClient } from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

import {
  eventThemeFrom,
  type EventThemeId,
  type EventThemeSettings,
} from './event-theme-model';

type EventThemeRow =
  Database['public']['Tables']['event_theme_settings']['Row'];

export function mapEventTheme(row: EventThemeRow): EventThemeSettings {
  return {
    activeTheme: eventThemeFrom(row.active_theme),
    effectsEnabled: row.effects_enabled,
    cursorEnabled: row.cursor_enabled,
    version: row.version,
    updatedAt: row.updated_at,
  };
}

export async function readEventTheme(): Promise<EventThemeSettings> {
  const { data, error } = await getSupabaseClient()
    .from('event_theme_settings')
    .select(
      'id, active_theme, effects_enabled, cursor_enabled, version, updated_at',
    )
    .eq('id', 1)
    .single();
  if (error) throw toAppError(error);
  if (!data) throw new AppError('UNAVAILABLE');
  return mapEventTheme(data);
}

export async function setEventTheme(
  theme: EventThemeId,
  expectedVersion: number,
): Promise<EventThemeSettings> {
  const { data, error } = await getSupabaseClient().rpc('set_event_theme', {
    p_theme: theme,
    p_expected_version: expectedVersion,
  });
  if (error) throw toAppError(error);
  if (!data) throw new AppError('UNAVAILABLE');
  return mapEventTheme(data);
}
