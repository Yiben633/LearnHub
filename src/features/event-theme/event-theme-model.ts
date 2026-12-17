export const eventThemeIds = [
  'default',
  'tet',
  'teachers_day',
  'halloween',
  'christmas',
] as const;

export type EventThemeId = (typeof eventThemeIds)[number];

export interface EventThemeSettings {
  activeTheme: EventThemeId;
  effectsEnabled: boolean;
  cursorEnabled: boolean;
  version: number;
  updatedAt: string | null;
}

export const defaultEventTheme: EventThemeSettings = {
  activeTheme: 'default',
  effectsEnabled: true,
  cursorEnabled: true,
  version: 0,
  updatedAt: null,
};

export const eventThemePresets: Record<
  EventThemeId,
  { name: string; accent: string; symbol: string; detail: string }
> = {
  default: {
    name: 'Mặc định',
    accent: '#4f46e5',
    symbol: '◆',
    detail: 'Giao diện LearnHub gốc',
  },
  tet: {
    name: 'Tết Nguyên đán',
    accent: '#c62828',
    symbol: '✿',
    detail: 'Hoa đào, sắc đỏ và vàng kim',
  },
  teachers_day: {
    name: 'Ngày Nhà giáo 20/11',
    accent: '#d35d79',
    symbol: '✎',
    detail: 'Sách, bút và lời tri ân',
  },
  halloween: {
    name: 'Halloween',
    accent: '#ea7b25',
    symbol: '🦇',
    detail: 'Bí ngô, dơi và ánh tím',
  },
  christmas: {
    name: 'Giáng sinh',
    accent: '#23845c',
    symbol: '❄',
    detail: 'Thông xanh, chuông và tuyết',
  },
};

export function eventThemeFrom(value: unknown): EventThemeId {
  return typeof value === 'string' &&
    (eventThemeIds as readonly string[]).includes(value)
    ? (value as EventThemeId)
    : 'default';
}
