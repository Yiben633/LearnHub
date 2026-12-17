import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';

import { getSupabaseClient } from '@/services/supabase-client';

import { EventThemeContext } from './event-theme-context';
import {
  defaultEventTheme,
  type EventThemeSettings,
} from './event-theme-model';
import { readEventTheme } from './event-theme-service';

export function EventThemeProvider({
  accountId,
  children,
}: {
  accountId: string;
  children: ReactNode;
}) {
  const client = useQueryClient();
  const [connected, setConnected] = useState(false);
  const query = useQuery<EventThemeSettings>({
    queryKey: ['account', accountId, 'event-theme'],
    queryFn: readEventTheme,
    enabled:
      Boolean(__LEARNHUB_SUPABASE_CONFIG__) && import.meta.env.MODE !== 'test',
    refetchInterval: 30_000,
    refetchOnWindowFocus: 'always',
    refetchOnReconnect: 'always',
    retry: 1,
    structuralSharing: (oldValue, newValue) => {
      const previous = oldValue as EventThemeSettings | undefined;
      const incoming = newValue as EventThemeSettings;
      return previous && previous.version > incoming.version
        ? previous
        : incoming;
    },
  });

  useEffect(() => {
    if (!__LEARNHUB_SUPABASE_CONFIG__ || import.meta.env.MODE === 'test')
      return;
    const supabase = getSupabaseClient();
    let mounted = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;
    async function subscribe() {
      const { data, error } = await supabase.auth.getSession();
      if (!mounted || error || !data.session) return;
      await supabase.realtime.setAuth(data.session.access_token);
      if (!mounted) return;
      channel = supabase
        .channel(`event-theme:${accountId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'event_theme_settings',
            filter: 'id=eq.1',
          },
          () =>
            void client.invalidateQueries({
              queryKey: ['account', accountId, 'event-theme'],
            }),
        )
        .subscribe((status) => {
          if (!mounted) return;
          setConnected(status === 'SUBSCRIBED');
          if (status === 'SUBSCRIBED')
            void client.invalidateQueries({
              queryKey: ['account', accountId, 'event-theme'],
            });
        });
    }
    void subscribe().catch(() => {
      if (mounted) setConnected(false);
    });
    return () => {
      mounted = false;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [accountId, client]);

  return (
    <EventThemeContext.Provider
      value={{
        settings: query.data ?? defaultEventTheme,
        loading: query.isPending,
        fetching: query.isFetching,
        error: query.isError,
        connected,
        retry: () => void query.refetch(),
        accept: (settings) =>
          client.setQueryData<EventThemeSettings>(
            ['account', accountId, 'event-theme'],
            (previous) =>
              previous && previous.version > settings.version
                ? previous
                : settings,
          ),
      }}
    >
      {children}
    </EventThemeContext.Provider>
  );
}
