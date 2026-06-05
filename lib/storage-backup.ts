import type { DisplayPreferences } from './display-preferences';
import type { PersistedTaskState } from './task-model';

export const BACKUP_VERSION = 1;
export const TODO_STORAGE_KEY = '@clean_slate_todos';
export const THEME_STORAGE_KEY = '@clean_slate_theme';
export const FONT_STORAGE_KEY = '@clean_slate_font';
export const DISPLAY_STORAGE_KEY = '@clean_slate_display_preferences';

export type BackupTheme = 'parchment' | 'mist' | 'blossom';
export type BackupFont = 'system' | 'rounded' | 'serif' | 'cursiveLight' | 'cursive';

export type BackupTaskState = PersistedTaskState;

export type BackupDisplayPreferences = DisplayPreferences;

export interface CleanSlateBackup {
  app: 'clean-slate-todo';
  version: typeof BACKUP_VERSION;
  exportedAt: number;
  todos: BackupTaskState;
  theme: BackupTheme;
  font: BackupFont;
  displayPreferences: BackupDisplayPreferences;
}

export interface BackupInput {
  todos: BackupTaskState;
  theme: BackupTheme;
  font: BackupFont;
  displayPreferences: BackupDisplayPreferences;
}

const VALID_THEMES: BackupTheme[] = ['parchment', 'mist', 'blossom'];
const VALID_FONTS: BackupFont[] = ['system', 'rounded', 'serif', 'cursiveLight', 'cursive'];
const MIN_FONT_SCALE = 0.7;
const MAX_FONT_SCALE = 1.4;
const DEFAULT_DISPLAY_PREFERENCES: BackupDisplayPreferences = {
  fontScale: 1,
  heading: 'Today',
  prompt: 'What would bring ease?',
  rotateWordsDaily: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function sanitizeTheme(value: unknown): BackupTheme {
  return VALID_THEMES.includes(value as BackupTheme) ? value as BackupTheme : 'parchment';
}

function sanitizeFont(value: unknown): BackupFont {
  return VALID_FONTS.includes(value as BackupFont) ? value as BackupFont : 'system';
}

function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function sanitizeTaskState(value: unknown, today: string): BackupTaskState {
  if (
    isRecord(value) &&
    value.version === 2 &&
    Array.isArray(value.tasks) &&
    Array.isArray(value.dailyOccurrences)
  ) {
    return {
      version: 2,
      tasks: value.tasks as PersistedTaskState['tasks'],
      dailyOccurrences: value.dailyOccurrences as PersistedTaskState['dailyOccurrences'],
      lastReconciledDate:
        typeof value.lastReconciledDate === 'string' ? value.lastReconciledDate : today,
    };
  }

  return {
    version: 2,
    tasks: [],
    dailyOccurrences: [],
    lastReconciledDate: today,
  };
}

function sanitizeDisplayPreferences(value: unknown): BackupDisplayPreferences {
  if (!isRecord(value)) return DEFAULT_DISPLAY_PREFERENCES;

  const fontScale = typeof value.fontScale === 'number' ? value.fontScale : 1;
  return {
    fontScale: Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, fontScale)),
    heading: typeof value.heading === 'string' && value.heading.trim()
      ? value.heading
      : DEFAULT_DISPLAY_PREFERENCES.heading,
    prompt: typeof value.prompt === 'string' && value.prompt.trim()
      ? value.prompt
      : DEFAULT_DISPLAY_PREFERENCES.prompt,
    rotateWordsDaily:
      typeof value.rotateWordsDaily === 'boolean'
        ? value.rotateWordsDaily
        : DEFAULT_DISPLAY_PREFERENCES.rotateWordsDaily,
  };
}

export function createBackup(input: BackupInput): CleanSlateBackup {
  return {
    app: 'clean-slate-todo',
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    todos: sanitizeTaskState(input.todos, formatLocalDate()),
    theme: sanitizeTheme(input.theme),
    font: sanitizeFont(input.font),
    displayPreferences: sanitizeDisplayPreferences(input.displayPreferences),
  };
}

export function serializeBackup(input: BackupInput) {
  return JSON.stringify(createBackup(input), null, 2);
}

export function parseBackupJson(
  json: string,
  today = formatLocalDate()
): CleanSlateBackup | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return undefined;
  }

  if (!isRecord(parsed)) return undefined;
  if (parsed.app !== 'clean-slate-todo' || parsed.version !== BACKUP_VERSION) {
    return undefined;
  }

  return {
    app: 'clean-slate-todo',
    version: BACKUP_VERSION,
    exportedAt: typeof parsed.exportedAt === 'number' ? parsed.exportedAt : Date.now(),
    todos: sanitizeTaskState(parsed.todos, today),
    theme: sanitizeTheme(parsed.theme),
    font: sanitizeFont(parsed.font),
    displayPreferences: sanitizeDisplayPreferences(
      parsed.displayPreferences ?? DEFAULT_DISPLAY_PREFERENCES
    ),
  };
}
