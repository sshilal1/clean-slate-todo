import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { useFonts, DancingScript_400Regular } from '@expo-google-fonts/dancing-script';
import { Caveat_400Regular } from '@expo-google-fonts/caveat';
import { FONT_STORAGE_KEY } from '@/lib/storage-backup';

export type FontFamily = 'system' | 'rounded' | 'serif' | 'cursiveLight' | 'cursive';

interface FontOption {
  id: FontFamily;
  name: string;
  preview: string;
  fontFamily: string;
}

export const fontOptions: FontOption[] = [
  {
    id: 'system',
    name: 'System',
    preview: 'Clean and modern',
    fontFamily: Platform.select({
      ios: 'System',
      android: 'sans-serif',
      default: 'system-ui',
    }) as string,
  },
  {
    id: 'rounded',
    name: 'Rounded',
    preview: 'Soft and friendly',
    fontFamily: Platform.select({
      ios: 'System',
      android: 'sans-serif',
      default: 'system-ui',
    }) as string,
  },
  {
    id: 'serif',
    name: 'Serif',
    preview: 'Classic and calm',
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'Georgia, serif',
    }) as string,
  },
  {
    id: 'cursiveLight',
    name: 'Cursive Light',
    preview: 'Relaxed and readable',
    fontFamily: 'Caveat_400Regular',
  },
  {
    id: 'cursive',
    name: 'Cursive',
    preview: 'Flowing and gentle',
    fontFamily: 'DancingScript_400Regular',
  },
];

const VALID_FONTS: FontFamily[] = ['system', 'rounded', 'serif', 'cursiveLight', 'cursive'];

// Get font style for a given font ID
export const getFontStyle = (fontId: FontFamily) => {
  if (fontId === 'rounded' && Platform.OS === 'ios') {
    return { fontFamily: 'System', fontVariant: ['stylistic-one' as const] };
  }
  if (fontId === 'cursive') {
    return { fontFamily: 'DancingScript_400Regular' };
  }
  if (fontId === 'cursiveLight') {
    return { fontFamily: 'Caveat_400Regular' };
  }
  const option = fontOptions.find(f => f.id === fontId);
  return { fontFamily: option?.fontFamily || 'System' };
};

interface FontContextType {
  font: FontFamily;
  setFont: (font: FontFamily) => void;
  fontStyle: ReturnType<typeof getFontStyle>;
  fontsLoaded: boolean;
}

const FontContext = createContext<FontContextType | undefined>(undefined);

export function FontProvider({ children }: { children: ReactNode }) {
  const [font, setFontState] = useState<FontFamily>('system');
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  const [fontsLoaded] = useFonts({
    DancingScript_400Regular,
    Caveat_400Regular,
  });

  useEffect(() => {
    AsyncStorage.getItem(FONT_STORAGE_KEY).then(stored => {
      if (stored && VALID_FONTS.includes(stored as FontFamily)) {
        setFontState(stored as FontFamily);
      }
      setPrefsLoaded(true);
    });
  }, []);

  const setFont = (newFont: FontFamily) => {
    setFontState(newFont);
    AsyncStorage.setItem(FONT_STORAGE_KEY, newFont);
  };

  if (!prefsLoaded || !fontsLoaded) {
    return null;
  }

  return (
    <FontContext.Provider value={{ font, setFont, fontStyle: getFontStyle(font), fontsLoaded }}>
      {children}
    </FontContext.Provider>
  );
}

export function useFont() {
  const context = useContext(FontContext);
  if (!context) {
    throw new Error('useFont must be used within FontProvider');
  }
  return context;
}
