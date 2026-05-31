import { StyleSheet, View, Text, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useTheme, themeOptions } from '@/contexts/theme-context';
import { useFont, fontOptions, FontFamily, getFontStyle } from '@/contexts/font-context';

function ThemeOption({
  name,
  preview,
  previewColor,
  selected,
  onSelect,
  fontStyle,
}: {
  name: string;
  preview: string;
  previewColor: string;
  selected: boolean;
  onSelect: () => void;
  fontStyle: object;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.option,
        { backgroundColor: colors.surface },
        selected && { borderColor: colors.accent, borderWidth: 2 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.colorPreview, { backgroundColor: previewColor }]} />
      <View style={styles.optionContent}>
        <Text style={[styles.optionName, { color: colors.text }, fontStyle]}>
          {name}
        </Text>
        <Text style={[styles.optionPreview, { color: colors.textSecondary }, fontStyle]}>
          {preview}
        </Text>
      </View>
      <View
        style={[
          styles.radioOuter,
          { borderColor: selected ? colors.accent : colors.textFaint },
        ]}
      >
        {selected && (
          <View style={[styles.radioInner, { backgroundColor: colors.accent }]} />
        )}
      </View>
    </Pressable>
  );
}

function FontOption({
  id,
  name,
  preview,
  selected,
  onSelect,
}: {
  id: FontFamily;
  name: string;
  preview: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const { colors } = useTheme();
  const previewFontStyle = getFontStyle(id);

  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.option,
        { backgroundColor: colors.surface },
        selected && { borderColor: colors.accent, borderWidth: 2 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={styles.optionContent}>
        <Text style={[styles.optionName, { color: colors.text }, previewFontStyle]}>
          {name}
        </Text>
        <Text style={[styles.optionPreview, { color: colors.textSecondary }, previewFontStyle]}>
          {preview}
        </Text>
      </View>
      <View
        style={[
          styles.radioOuter,
          { borderColor: selected ? colors.accent : colors.textFaint },
        ]}
      >
        {selected && (
          <View style={[styles.radioInner, { backgroundColor: colors.accent }]} />
        )}
      </View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, theme, setTheme } = useTheme();
  const { font, setFont, fontStyle } = useFont();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable accessibilityLabel="Back to Today" onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color={colors.textSecondary} />
          </Pressable>
          <Animated.Text
            entering={FadeIn.duration(600)}
            style={[styles.title, { color: colors.text }, fontStyle]}
          >
            Settings
          </Animated.Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }, fontStyle]}>
          Theme
        </Text>

        <View style={styles.options}>
          {themeOptions.map(option => (
            <ThemeOption
              key={option.id}
              name={option.name}
              preview={option.preview}
              previewColor={option.light.accent}
              selected={theme === option.id}
              onSelect={() => setTheme(option.id)}
              fontStyle={fontStyle}
            />
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 32 }, fontStyle]}>
          Font
        </Text>

        <View style={styles.options}>
          {fontOptions.map(option => (
            <FontOption
              key={option.id}
              id={option.id}
              name={option.name}
              preview={option.preview}
              selected={font === option.id}
              onSelect={() => setFont(option.id)}
            />
          ))}
        </View>

        <Text style={[styles.hint, { color: colors.textFaint }, fontStyle]}>
          Your choices are saved automatically
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 34,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
  },
  backButton: {
    paddingVertical: 6,
    paddingRight: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  options: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorPreview: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  optionContent: {
    flex: 1,
  },
  optionName: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 4,
  },
  optionPreview: {
    fontSize: 14,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  hint: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 24,
  },
});
