import type { CSSProperties } from "react";

export type EventVisualPreset =
  | "default" | "tet" | "20-11" | "halloween" | "giang-sinh";

/** Presentation-only mapping. Existing persisted IDs stay unchanged. */
export function toEventVisualPreset(value: unknown): EventVisualPreset {
  switch (value) {
    case "tet": return "tet";
    case "teachers_day":
    case "20-11": return "20-11";
    case "halloween": return "halloween";
    case "christmas":
    case "giang-sinh": return "giang-sinh";
    default: return "default";
  }
}

type Props = {
  preset: EventVisualPreset;
  motionEnabled: boolean;
  quiet?: boolean;
};

/** Mount once in an existing themed layout (no global state here).
 * The ancestor receives data-lh-event and existing motion/cursor flags.
 * CSS handles touch/mobile/reduced-motion. */
export function EventVisualLayer({ preset, motionEnabled, quiet }: Props) {
  if (preset === "default" || !motionEnabled || quiet) return null;
  return (
    <div className="lh-ev-particles" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => {
        const style = {
          "--lh-x": `${(3 + index * 6.2) % 94}%`,
          "--lh-duration": `${7 + (index % 5) * 1.4}s`,
          "--lh-delay": `-${(index * 1.13) % 9}s`,
          "--lh-size": `${20 + (index % 3) * 3}px`,
        } as CSSProperties;
        return <span key={index} className="lh-ev-particle" style={style} />;
      })}
    </div>
  );
}
