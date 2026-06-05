import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';

import {
  adjustFontScale,
  DEFAULT_DISPLAY_PREFERENCES,
  DisplayPreferences,
  resolveDisplayWords,
  sanitizeDisplayPreferences,
  scaleFontSize,
} from '@/lib/display-preferences';
import { DISPLAY_STORAGE_KEY } from '@/lib/storage-backup';
import { formatLocalDate } from '@/lib/task-model';

interface DisplayPreferencesContextType extends DisplayPreferences {
  displayHeading: string;
  displayPrompt: string;
  decreaseFontScale: () => void;
  increaseFontScale: () => void;
  setHeading: (heading: string) => void;
  setPrompt: (prompt: string) => void;
  setRotateWordsDaily: (rotate: boolean) => void;
  replaceDisplayPreferences: (preferences: DisplayPreferences) => void;
  textSize: (size: number) => number;
}

const DisplayPreferencesContext = createContext<DisplayPreferencesContextType | undefined>(
  undefined
);

export function DisplayPreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(DEFAULT_DISPLAY_PREFERENCES);
  const [today, setToday] = useState(formatLocalDate());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(DISPLAY_STORAGE_KEY).then(stored => {
      let parsed: unknown;
      try {
        parsed = stored ? JSON.parse(stored) : undefined;
      } catch {
        parsed = undefined;
      }
      setPreferences(sanitizeDisplayPreferences(parsed));
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(DISPLAY_STORAGE_KEY, JSON.stringify(preferences));
  }, [loaded, preferences]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') setToday(formatLocalDate());
    });
    return () => subscription.remove();
  }, []);

  const decreaseFontScale = useCallback(() => {
    setPreferences(current => ({
      ...current,
      fontScale: adjustFontScale(current.fontScale, -1),
    }));
  }, []);

  const increaseFontScale = useCallback(() => {
    setPreferences(current => ({
      ...current,
      fontScale: adjustFontScale(current.fontScale, 1),
    }));
  }, []);

  const setHeading = useCallback((heading: string) => {
    setPreferences(current => ({ ...current, heading }));
  }, []);

  const setPrompt = useCallback((prompt: string) => {
    setPreferences(current => ({ ...current, prompt }));
  }, []);

  const setRotateWordsDaily = useCallback((rotateWordsDaily: boolean) => {
    setPreferences(current => ({ ...current, rotateWordsDaily }));
  }, []);

  const replaceDisplayPreferences = useCallback((nextPreferences: DisplayPreferences) => {
    setPreferences(sanitizeDisplayPreferences(nextPreferences));
  }, []);

  const value = useMemo(() => {
    const words = resolveDisplayWords(preferences, today);
    return {
      ...preferences,
      displayHeading: words.heading,
      displayPrompt: words.prompt,
      decreaseFontScale,
      increaseFontScale,
      setHeading,
      setPrompt,
      setRotateWordsDaily,
      replaceDisplayPreferences,
      textSize: (size: number) => scaleFontSize(size, preferences.fontScale),
    };
  }, [
    decreaseFontScale,
    increaseFontScale,
    preferences,
    setHeading,
    setPrompt,
    setRotateWordsDaily,
    replaceDisplayPreferences,
    today,
  ]);

  if (!loaded) return null;
  return (
    <DisplayPreferencesContext.Provider value={value}>
      {children}
    </DisplayPreferencesContext.Provider>
  );
}

export function useDisplayPreferences() {
  const context = useContext(DisplayPreferencesContext);
  if (!context) {
    throw new Error('useDisplayPreferences must be used within DisplayPreferencesProvider');
  }
  return context;
}
