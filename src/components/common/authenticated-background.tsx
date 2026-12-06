import { memo, useEffect, useRef } from 'react';

import './authenticated-background.css';

export const AuthenticatedBackground = memo(function AuthenticatedBackground({
  animate,
}: {
  animate: boolean;
}) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    function syncVisibility() {
      element?.toggleAttribute('data-paused', document.hidden);
    }
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () =>
      document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  return (
    <div
      ref={layer}
      className="authenticated-background"
      data-animated={animate}
      aria-hidden="true"
    />
  );
});
