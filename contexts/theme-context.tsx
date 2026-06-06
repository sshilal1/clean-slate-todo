import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME_STORAGE_KEY } from '@/lib/storage-backup';

export type ThemeId = 'parchment' | 'mist' | 'blossom';

interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  textFaint: string;
  accent: string;
  accentFaint: string;
}

interface ThemeOption {
  id: ThemeId;
  name: string;
  preview: string;
  light: ThemeColors;
  dark: ThemeColors;
}

export const themeOptions: ThemeOption[] = [
  {
    id: 'parchment',
    name: 'Parchment',
    preview: 'Warm and earthy',
    light: {
      background: '#FDF6E3',
      surface: '#F5EFDC',
      text: '#5C5347',
      textSecondary: '#8B8378',
      textFaint: '#B8B0A3',
      accent: '#9CB4A3',
      accentFaint: '#D4E0D8',
    },
    dark: {
      background: '#2C2A26',
      surface: '#3D3A34',
      text: '#E8E4DC',
      textSecondary: '#9E9A92',
      textFaint: '#6B675F',
      accent: '#9CB4A3',
      accentFaint: '#4A5C50',
    },
  },
  {
    id: 'mist',
    name: 'Mist',
    preview: 'Cool and calm',
    light: {
      background: '#F5F7FA',
      surface: '#E8ECF1',
      text: '#4A5568',
      textSecondary: '#718096',
      textFaint: '#A0AEC0',
      accent: '#7B9EBF',
      accentFaint: '#D4E2EF',
    },
    dark: {
      background: '#1A202C',
      surface: '#2D3748',
      text: '#E2E8F0',
      textSecondary: '#A0AEC0',
      textFaint: '#4A5568',
      accent: '#7B9EBF',
      accentFaint: '#3D5A73',
    },
  },
  {
    id: 'blossom',
    name: 'Blossom',
    preview: 'Soft and gentle',
    light: {
      background: '#FDF7F7',
      surface: '#F5EBEB',
      text: '#5D4E4E',
      textSecondary: '#8B7878',
      textFaint: '#B8A8A8',
      accent: '#C4A4A4',
      accentFaint: '#E8D8D8',
    },
    dark: {
      background: '#2A2424',
      surface: '#3A3232',
      text: '#E8DCDC',
      textSecondary: '#A89898',
      textFaint: '#685858',
      accent: '#C4A4A4',
      accentFaint: '#5C4848',
    },
  },
];

const VALID_THEMES: ThemeId[] = ['parchment', 'mist', 'blossom'];

interface ThemeContextType {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>('parchment');
  const [loaded, setLoaded] = useState(false);

  // We'll get color scheme from the hook in a moment
  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then(stored => {
      if (stored && VALID_THEMES.includes(stored as ThemeId)) {
        setThemeState(stored as ThemeId);
      }
      setLoaded(true);
    });
  }, []);

  const setTheme = (newTheme: ThemeId) => {
    setThemeState(newTheme);
    AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
  };

  const themeOption = themeOptions.find(t => t.id === theme) || themeOptions[0];
  const colors = themeOption[colorScheme];

  if (!loaded) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, colors }}>
      <ColorSchemeUpdater onColorSchemeChange={setColorScheme} />
      {children}
    </ThemeContext.Provider>
  );
}

// Helper component to sync system color scheme
import { useColorScheme as useSystemColorScheme } from 'react-native';

function ColorSchemeUpdater({ onColorSchemeChange }: { onColorSchemeChange: (scheme: 'light' | 'dark') => void }) {
  const systemScheme = useSystemColorScheme();

  useEffect(() => {
    onColorSchemeChange(systemScheme === 'dark' ? 'dark' : 'light');
  }, [systemScheme, onColorSchemeChange]);

  return null;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
