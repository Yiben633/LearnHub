import { createContext, useContext } from 'react';

import type { EventThemeSettings } from './event-theme-model';

export interface EventThemeContextValue {
  settings: EventThemeSettings;
  loading: boolean;
  fetching: boolean;
  error: boolean;
  connected: boolean;
  retry: () => void;
  accept: (settings: EventThemeSettings) => void;
}

export const EventThemeContext = createContext<EventThemeContextValue | null>(
  null,
);

export function useEventTheme() {
  const context = useContext(EventThemeContext);
  if (!context) throw new Error('EventThemeProvider is missing');
  return context;
}

export function useOptionalEventTheme() {
  return useContext(EventThemeContext);
}
