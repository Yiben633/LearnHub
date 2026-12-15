import { useState, useSyncExternalStore } from 'react';

const reducedMotion = '(prefers-reduced-motion: reduce)';

function subscribe(listener: () => void) {
  const query = window.matchMedia?.(reducedMotion);
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
}

function canAnimate() {
  return !(window.matchMedia?.(reducedMotion).matches ?? false);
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
    preference,
    enabled: allowed && preference,
    toggle() {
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
