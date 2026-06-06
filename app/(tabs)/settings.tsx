import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useTheme, themeOptions } from '@/contexts/theme-context';
import { useFont, fontOptions, FontFamily, getFontStyle } from '@/contexts/font-context';
import { useTodos } from '@/contexts/todo-context';
import { HEADING_PRESETS, PROMPT_PRESETS } from '@/lib/display-preferences';
import { parseBackupJson, serializeBackup } from '@/lib/storage-backup';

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
  const { textSize } = useDisplayPreferences();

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
        <Text style={[styles.optionName, { color: colors.text, fontSize: textSize(18) }, fontStyle]}>
          {name}
        </Text>
        <Text style={[styles.optionPreview, { color: colors.textSecondary, fontSize: textSize(14) }, fontStyle]}>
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
  const { textSize } = useDisplayPreferences();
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
        <Text style={[styles.optionName, { color: colors.text, fontSize: textSize(18) }, previewFontStyle]}>
          {name}
        </Text>
        <Text style={[styles.optionPreview, { color: colors.textSecondary, fontSize: textSize(14) }, previewFontStyle]}>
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

function PhraseSetting({
  label,
  value,
  presets,
  onSelect,
}: {
  label: string;
  value: string;
  presets: string[];
  onSelect: (value: string) => void;
}) {
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { textSize } = useDisplayPreferences();
  const [custom, setCustom] = useState('');
  const hasCustomValue = !presets.includes(value);

  useEffect(() => {
    setCustom(hasCustomValue ? value : '');
  }, [hasCustomValue, value]);

  const useCustomWords = () => {
    const trimmed = custom.trim();
    if (trimmed) onSelect(trimmed);
  };

  return (
    <View style={styles.phraseBlock}>
      <Text style={[styles.phraseLabel, { color: colors.text }, fontStyle, { fontSize: textSize(16) }]}>
        {label}
      </Text>
      <View style={styles.wordChoices}>
        {presets.map(preset => (
          <Pressable
            key={preset}
            onPress={() => onSelect(preset)}
            style={[
              styles.wordChoice,
              { borderColor: value === preset ? colors.accent : colors.surface },
              value === preset && { backgroundColor: colors.accentFaint },
            ]}
          >
            <Text style={[styles.wordChoiceText, { color: colors.text }, fontStyle, { fontSize: textSize(14) }]}>
              {preset}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.customRow}>
        <TextInput
          accessibilityLabel={`Custom ${label.toLowerCase()}`}
          value={custom}
          onChangeText={setCustom}
          onSubmitEditing={useCustomWords}
          placeholder="Your own words"
          placeholderTextColor={colors.textFaint}
          style={[
            styles.customInput,
            { color: colors.text, backgroundColor: colors.surface, fontSize: textSize(15) },
            fontStyle,
          ]}
        />
        <Pressable
          accessibilityLabel={`Use custom ${label.toLowerCase()}`}
          onPress={useCustomWords}
          style={[styles.useButton, { backgroundColor: colors.accent }]}
        >
          <Text style={[styles.useButtonText, { color: colors.background, fontSize: textSize(13) }, fontStyle]}>
            Use
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, theme, setTheme } = useTheme();
  const { font, setFont, fontStyle } = useFont();
  const { taskState, replaceTaskState } = useTodos();
  const {
    fontScale,
    heading,
    prompt,
    rotateWordsDaily,
    decreaseFontScale,
    increaseFontScale,
    setHeading,
    setPrompt,
    setRotateWordsDaily,
    replaceDisplayPreferences,
    textSize,
  } = useDisplayPreferences();
  const [backupMode, setBackupMode] = useState<'export' | 'import'>();
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupJson, setBackupJson] = useState('');
  const [restoreText, setRestoreText] = useState('');
  const [backupMessage, setBackupMessage] = useState('');

  const displayPreferences = {
    fontScale,
    heading,
    prompt,
    rotateWordsDaily,
  };

  const showExport = () => {
    setBackupJson(serializeBackup({
      todos: taskState,
      theme,
      font,
      displayPreferences,
    }));
    setBackupMode('export');
    setBackupMessage('Copy this JSON and keep it somewhere safe.');
  };

  const showImport = () => {
    setBackupMode('import');
    setBackupMessage('Paste a Clean Slate backup JSON to restore it here.');
  };

  const restoreBackup = () => {
    const backup = parseBackupJson(restoreText);
    if (!backup) {
      setBackupMessage('That backup does not look valid.');
      return;
    }

    replaceTaskState(backup.todos);
    setTheme(backup.theme);
    setFont(backup.font);
    replaceDisplayPreferences(backup.displayPreferences);
    setRestoreText('');
    setBackupMessage('Backup restored.');
  };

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
            style={[styles.title, { color: colors.text, fontSize: textSize(34) }, fontStyle]}
          >
            Settings
          </Animated.Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontSize: textSize(14) }, fontStyle]}>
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

        <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 32, fontSize: textSize(14) }, fontStyle]}>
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

        <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 32, fontSize: textSize(14) }, fontStyle]}>
          Text size
        </Text>

        <View style={[styles.sizeControl, { backgroundColor: colors.surface }]}>
          <Pressable
            accessibilityLabel="Decrease text size"
            onPress={decreaseFontScale}
            style={styles.sizeButton}
          >
            <Ionicons name="remove" size={22} color={colors.textSecondary} />
          </Pressable>
          <Text style={[styles.sizeValue, { color: colors.text }, fontStyle, { fontSize: textSize(16) }]}>
            {Math.round(fontScale * 100)}%
          </Text>
          <Pressable
            accessibilityLabel="Increase text size"
            onPress={increaseFontScale}
            style={styles.sizeButton}
          >
            <Ionicons name="add" size={22} color={colors.textSecondary} />
          </Pressable>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 32, fontSize: textSize(14) }, fontStyle]}>
          Words
        </Text>

        <Pressable
          accessibilityLabel="Daily rotation"
          accessibilityState={{ checked: rotateWordsDaily }}
          onPress={() => setRotateWordsDaily(!rotateWordsDaily)}
          style={[styles.rotationRow, { backgroundColor: colors.surface }]}
        >
          <View style={styles.rotationContent}>
            <Text style={[styles.rotationTitle, { color: colors.text }, fontStyle, { fontSize: textSize(16) }]}>
              Daily rotation
            </Text>
            <Text style={[styles.rotationDescription, { color: colors.textSecondary }, fontStyle, { fontSize: textSize(13) }]}>
              Gently change both phrases each day
            </Text>
          </View>
          <View
            style={[
              styles.check,
              { borderColor: rotateWordsDaily ? colors.accent : colors.textFaint },
              rotateWordsDaily && { backgroundColor: colors.accent },
            ]}
          >
            {rotateWordsDaily && (
              <Ionicons name="checkmark" size={14} color={colors.background} />
            )}
          </View>
        </Pressable>

        <PhraseSetting label="Heading" value={heading} presets={HEADING_PRESETS} onSelect={setHeading} />
        <PhraseSetting label="Prompt" value={prompt} presets={PROMPT_PRESETS} onSelect={setPrompt} />

        <View style={styles.backupWrap}>
          <Pressable
            accessibilityLabel="Backup"
            accessibilityState={{ expanded: backupOpen }}
            onPress={() => setBackupOpen(open => !open)}
            style={[styles.backupToggle, { backgroundColor: colors.surface }]}
          >
            <View style={styles.backupToggleContent}>
              <Text style={[styles.backupToggleTitle, { color: colors.text, fontSize: textSize(16) }, fontStyle]}>
                Backup
              </Text>
              <Text style={[styles.backupToggleDescription, { color: colors.textSecondary, fontSize: textSize(13) }, fontStyle]}>
                Export or restore saved data
              </Text>
            </View>
            <Ionicons
              name={backupOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.textFaint}
            />
          </Pressable>

          {backupOpen && (
            <View style={[styles.backupPanel, { backgroundColor: colors.surface }]}>
              <View style={styles.backupActions}>
                <Pressable
                  accessibilityLabel="Export backup JSON"
                  onPress={showExport}
                  style={[styles.backupButton, { backgroundColor: colors.accent }]}
                >
                  <Text style={[styles.backupButtonText, { color: colors.background, fontSize: textSize(13) }, fontStyle]}>
                    Export JSON
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityLabel="Import backup JSON"
                  onPress={showImport}
                  style={[styles.backupButton, styles.backupSecondaryButton, { borderColor: colors.accent }]}
                >
                  <Text style={[styles.backupButtonText, { color: colors.text, fontSize: textSize(13) }, fontStyle]}>
                    Import JSON
                  </Text>
                </Pressable>
              </View>

              {backupMode === 'export' && (
                <TextInput
                  accessibilityLabel="Backup JSON"
                  value={backupJson}
                  editable={false}
                  multiline
                  selectTextOnFocus
                  style={[
                    styles.backupTextBox,
                    { color: colors.text, backgroundColor: colors.background, fontSize: textSize(12) },
                  ]}
                />
              )}

              {backupMode === 'import' && (
                <>
                  <TextInput
                    accessibilityLabel="Paste backup JSON"
                    value={restoreText}
                    onChangeText={setRestoreText}
                    multiline
                    placeholder="Paste backup JSON"
                    placeholderTextColor={colors.textFaint}
                    style={[
                      styles.backupTextBox,
                      styles.restoreTextBox,
                      { color: colors.text, backgroundColor: colors.background, fontSize: textSize(13) },
                      fontStyle,
                    ]}
                  />
                  <Pressable
                    accessibilityLabel="Restore backup"
                    onPress={restoreBackup}
                    style={[
                      styles.restoreButton,
                      { backgroundColor: restoreText.trim() ? colors.accent : colors.accentFaint },
                    ]}
                    disabled={!restoreText.trim()}
                  >
                    <Text style={[styles.restoreButtonText, { color: colors.background, fontSize: textSize(13) }, fontStyle]}>
                      Restore backup
                    </Text>
                  </Pressable>
                </>
              )}

              {backupMessage ? (
                <Text style={[styles.backupMessage, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
                  {backupMessage}
                </Text>
              ) : null}
            </View>
          )}
        </View>

        <Text style={[styles.hint, { color: colors.textFaint, fontSize: textSize(13) }, fontStyle]}>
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
  sizeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  sizeButton: {
    padding: 8,
  },
  sizeValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  phraseBlock: {
    marginBottom: 24,
  },
  phraseLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 10,
  },
  wordChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  wordChoice: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  wordChoiceText: {
    fontSize: 14,
  },
  customRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  customInput: {
    flex: 1,
    borderRadius: 10,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  useButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  useButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  rotationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  rotationContent: {
    flex: 1,
  },
  rotationTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 3,
  },
  rotationDescription: {
    fontSize: 13,
  },
  backupWrap: {
    marginTop: 8,
  },
  backupToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
  },
  backupToggleContent: {
    flex: 1,
  },
  backupToggleTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 3,
  },
  backupToggleDescription: {
    fontSize: 13,
  },
  backupPanel: {
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  backupActions: {
    flexDirection: 'row',
    gap: 8,
  },
  backupButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  backupSecondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  backupButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  backupTextBox: {
    minHeight: 120,
    maxHeight: 220,
    borderRadius: 10,
    marginTop: 12,
    padding: 12,
    textAlignVertical: 'top',
  },
  restoreTextBox: {
    minHeight: 96,
  },
  restoreButton: {
    alignItems: 'center',
    borderRadius: 10,
    marginTop: 10,
    paddingVertical: 11,
  },
  restoreButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  backupMessage: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 10,
  },
  check: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
});
