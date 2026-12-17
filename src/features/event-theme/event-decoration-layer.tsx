import { useEffect, useRef } from 'react';

import type { EventThemeId } from './event-theme-model';
import { EventAccessory } from './event-accessories';

import './event-theme.css';

export function EventDecorationLayer({
  theme,
  effectsEnabled,
}: {
  theme: EventThemeId;
  effectsEnabled: boolean;
}) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    const sync = () => element.toggleAttribute('data-paused', document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [theme, effectsEnabled]);

  if (theme === 'default' || !effectsEnabled) return null;
  return (
    <div
      ref={layer}
      key={theme}
      className="event-decoration-layer"
      data-theme={theme}
      data-effects={effectsEnabled}
      aria-hidden="true"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <span className="event-particle" key={index}>
          <EventAccessory theme={theme} variant={index % 3} />
        </span>
      ))}
    </div>
  );
}
