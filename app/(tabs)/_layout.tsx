import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/contexts/theme-context';

function TabIcon({ focused, type }: { focused: boolean; type: 'today' | 'settings' }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.icon,
        {
          backgroundColor: focused ? colors.accent : 'transparent',
          borderColor: focused ? colors.accent : colors.textFaint,
        },
        type === 'settings' && styles.iconSettings,
      ]}
    />
  );
}

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.surface,
          borderTopWidth: 1,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '400',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} type="today" />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} type="settings" />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
  },
  iconSettings: {
    borderRadius: 6,
  },
});
