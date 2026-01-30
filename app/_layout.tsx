import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import 'react-native-reanimated';

import { FontProvider } from '@/contexts/font-context';
import { TodoProvider } from '@/contexts/todo-context';
import { ThemeProvider, useTheme } from '@/contexts/theme-context';

function RootLayoutNav() {
  const { colors } = useTheme();
  const colorScheme = useColorScheme();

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
        <TodoProvider>
          <RootLayoutNav />
        </TodoProvider>
      </FontProvider>
    </ThemeProvider>
  );
}
