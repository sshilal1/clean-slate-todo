import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import 'react-native-reanimated';

import { DisplayPreferencesProvider } from '@/contexts/display-preferences-context';
import { FontProvider } from '@/contexts/font-context';
import { TodoProvider } from '@/contexts/todo-context';
import { ThemeProvider, useTheme } from '@/contexts/theme-context';

SplashScreen.setOptions({
  duration: 450,
  fade: true,
});
void SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { colors } = useTheme();
  const colorScheme = useColorScheme();

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <FontProvider>
        <DisplayPreferencesProvider>
          <TodoProvider>
            <RootLayoutNav />
          </TodoProvider>
        </DisplayPreferencesProvider>
      </FontProvider>
    </ThemeProvider>
  );
}
