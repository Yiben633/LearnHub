import { useState, useSyncExternalStore } from 'react';

const desktopMotion =
  '(min-width: 64rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

function subscribe(listener: () => void) {
  const query = window.matchMedia?.(desktopMotion);
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
}

function canAnimate() {
  return window.matchMedia?.(desktopMotion).matches ?? false;
}

export function usePortalMotion(accountId: string) {
  const key = `learnhub:portal-motion:${accountId}`;
  const allowed = useSyncExternalStore(subscribe, canAnimate, () => false);
  const [preference, setPreference] = useState(() => {
    try {
      return localStorage.getItem(key) !== 'off';
    } catch {
      return true;
    }
  });

  return {
    allowed,
    enabled: allowed && preference,
    toggle() {
      if (!allowed) return;
      const next = !preference;
      setPreference(next);
      try {
        localStorage.setItem(key, next ? 'on' : 'off');
      } catch {
        // The preference still applies while this account portal stays open.
      }
    },
  };
}
