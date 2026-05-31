export const MIN_FONT_SCALE = 0.7;
export const MAX_FONT_SCALE = 1.4;
export const FONT_SCALE_STEP = 0.1;

export const HEADING_PRESETS = [
  'Today',
  'Todo today',
  'Todo',
  'For today',
  'A gentle list',
];

export const PROMPT_PRESETS = [
  'What needs your attention?',
  'What matters today?',
  'What would you like to tend to?',
  'What is on your mind?',
  'What would bring ease?',
];

export interface DisplayPreferences {
  fontScale: number;
  heading: string;
  prompt: string;
  rotateWordsDaily: boolean;
}

export const DEFAULT_DISPLAY_PREFERENCES: DisplayPreferences = {
  fontScale: 1,
  heading: HEADING_PRESETS[0],
  prompt: PROMPT_PRESETS[0],
  rotateWordsDaily: true,
};

function clampFontScale(value: number) {
  const clamped = Math.max(MIN_FONT_SCALE, Math.min(MAX_FONT_SCALE, value));
  return Math.round(clamped * 10) / 10;
}

export function adjustFontScale(fontScale: number, direction: -1 | 1) {
  return clampFontScale(fontScale + direction * FONT_SCALE_STEP);
}

export function scaleFontSize(size: number, fontScale: number) {
  return Math.round(size * clampFontScale(fontScale));
}

export function sanitizeDisplayPreferences(stored: unknown): DisplayPreferences {
  if (!stored || typeof stored !== 'object') return DEFAULT_DISPLAY_PREFERENCES;

  const candidate = stored as Partial<DisplayPreferences>;
  return {
    fontScale:
      typeof candidate.fontScale === 'number'
        ? clampFontScale(candidate.fontScale)
        : DEFAULT_DISPLAY_PREFERENCES.fontScale,
    heading:
      typeof candidate.heading === 'string' && candidate.heading.trim()
        ? candidate.heading.trim()
        : DEFAULT_DISPLAY_PREFERENCES.heading,
    prompt:
      typeof candidate.prompt === 'string' && candidate.prompt.trim()
        ? candidate.prompt.trim()
        : DEFAULT_DISPLAY_PREFERENCES.prompt,
    rotateWordsDaily:
      typeof candidate.rotateWordsDaily === 'boolean'
        ? candidate.rotateWordsDaily
        : DEFAULT_DISPLAY_PREFERENCES.rotateWordsDaily,
  };
}

function localDateIndex(localDate: string) {
  const [year, month, day] = localDate.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / (24 * 60 * 60 * 1000));
}

export function resolveDisplayWords(preferences: DisplayPreferences, localDate: string) {
  if (!preferences.rotateWordsDaily) {
    return { heading: preferences.heading, prompt: preferences.prompt };
  }

  const index = localDateIndex(localDate);
  return {
    heading: HEADING_PRESETS[index % HEADING_PRESETS.length],
    prompt: PROMPT_PRESETS[index % PROMPT_PRESETS.length],
  };
}
