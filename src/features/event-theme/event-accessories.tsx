import type { EventThemeId } from './event-theme-model';

type AccessoryProps = {
  theme: Exclude<EventThemeId, 'default'>;
  variant: number;
};

/** Presentation-only SVGs adapted from the supplied event accessory reference. */
export function EventAccessory({ theme, variant }: AccessoryProps) {
  if (theme === 'tet') {
    if (variant === 0)
      return (
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="7" r="3.6" fill="#facc15" stroke="#b45309" />
          <circle cx="20" cy="12" r="3.6" fill="#facc15" stroke="#b45309" />
          <circle cx="18" cy="19" r="3.6" fill="#facc15" stroke="#b45309" />
          <circle cx="10" cy="19" r="3.6" fill="#facc15" stroke="#b45309" />
          <circle cx="8" cy="12" r="3.6" fill="#facc15" stroke="#b45309" />
          <circle cx="14" cy="14" r="2.6" fill="#dc2626" />
        </svg>
      );
    if (variant === 1)
      return (
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="7" r="3.5" fill="#f472b6" stroke="#be185d" />
          <circle cx="20" cy="12" r="3.5" fill="#f472b6" stroke="#be185d" />
          <circle cx="18" cy="19" r="3.5" fill="#f472b6" stroke="#be185d" />
          <circle cx="10" cy="19" r="3.5" fill="#f472b6" stroke="#be185d" />
          <circle cx="8" cy="12" r="3.5" fill="#f472b6" stroke="#be185d" />
          <circle cx="14" cy="14" r="2.4" fill="#facc15" />
        </svg>
      );
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <rect
          x="7"
          y="4"
          width="14"
          height="20"
          rx="2.5"
          fill="#dc2626"
          stroke="#facc15"
          strokeWidth="1.6"
        />
        <path d="M7 10c4 3 10 3 14 0" stroke="#facc15" strokeWidth="1.5" />
        <circle cx="14" cy="12" r="2" fill="#facc15" />
      </svg>
    );
  }
  if (theme === 'teachers_day') {
    if (variant === 0)
      return (
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="7" r="3.5" fill="#facc15" stroke="#b45309" />
          <circle cx="20" cy="12" r="3.5" fill="#facc15" stroke="#b45309" />
          <circle cx="18" cy="19" r="3.5" fill="#facc15" stroke="#b45309" />
          <circle cx="10" cy="19" r="3.5" fill="#facc15" stroke="#b45309" />
          <circle cx="8" cy="12" r="3.5" fill="#facc15" stroke="#b45309" />
          <circle cx="14" cy="14" r="3" fill="#78350f" />
        </svg>
      );
    if (variant === 1)
      return (
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <path
            d="M14 23S5 17.5 5 10.5C5 7.5 7.5 5.5 10 5.5c2 0 3.3 1.3 4 2.5.7-1.2 2-2.5 4-2.5 2.5 0 5 2 5 5 0 7-9 12.5-9 12.5Z"
            fill="#ec4899"
            stroke="#fff"
          />
        </svg>
      );
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <rect
          x="4"
          y="8"
          width="20"
          height="13"
          rx="2.5"
          fill="#fff1f2"
          stroke="#be185d"
          strokeWidth="1.8"
        />
        <path d="m4 9 10 7 10-7" stroke="#be185d" strokeWidth="1.8" />
      </svg>
    );
  }
  if (theme === 'halloween') {
    if (variant === 0)
      return (
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <ellipse
            cx="14"
            cy="16"
            rx="9.5"
            ry="7.5"
            fill="#ea580c"
            stroke="#7c2d12"
            strokeWidth="1.5"
          />
          <path
            d="M14 8.5V5"
            stroke="#15803d"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="m9.5 14 2.3-2L14 14m2 0 2.3-2 2.2 2" fill="#191731" />
        </svg>
      );
    if (variant === 1)
      return (
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <path
            d="M14 16C12 12 7 9 3 12c2 2 2 5 0 7 4-2 8-1 11 2 3-3 7-4 11-2-2-2-2-5 0-7-4-3-9 0-11 4Z"
            fill="#4c1d95"
            stroke="#fff"
          />
        </svg>
      );
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="m14 4 3 7 7-2-4 6 4 4-9 1-1 5-1-5-9-1 4-4-4-6 7 2 3-7Z"
          fill="#f97316"
          stroke="#7c2d12"
        />
      </svg>
    );
  }
  if (variant === 0)
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="M14 2v24M3.6 8 24.4 20M24.4 8 3.6 20"
          stroke="#0284c7"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M14 2v24M3.6 8 24.4 20M24.4 8 3.6 20"
          stroke="#fff"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="14" cy="14" r="2.5" fill="#38bdf8" />
      </svg>
    );
  if (variant === 1)
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="m14 2 3.5 7.5 8 1-6 5.5 1.5 8-7-4-7 4 1.5-8-6-5.5 8-1L14 2Z"
          fill="#facc15"
          stroke="#b45309"
        />
      </svg>
    );
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <path
        d="M17 24V10c0-3.5-3-5.5-6-4.5-2.5.8-3.5 3-2.5 5"
        stroke="#dc2626"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M17 24V10c0-3.5-3-5.5-6-4.5-2.5.8-3.5 3-2.5 5"
        stroke="#fff"
        strokeWidth="4.5"
        strokeDasharray="3 4"
        strokeLinecap="round"
      />
    </svg>
  );
}
