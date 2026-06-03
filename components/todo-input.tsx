import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useFont } from '@/contexts/font-context';
import { useTheme } from '@/contexts/theme-context';

export function TodoInput({
  onConfigure,
  placeholder,
}: {
  onConfigure: (text: string) => void;
  placeholder: string;
}) {
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { textSize } = useDisplayPreferences();
  const scale = useSharedValue(1);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    scale.value = withSpring(0.98, { damping: 15 }, () => {
      scale.value = withSpring(1, { damping: 15 });
    });
    onConfigure(trimmed);
    setText('');
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={[styles.inputWrapper, { backgroundColor: colors.surface }]}>
        <TextInput
          accessibilityLabel="New task"
          style={[styles.input, { color: colors.text, fontSize: textSize(17) }, fontStyle]}
          value={text}
          onChangeText={setText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.textFaint}
          onSubmitEditing={handleSubmit}
          returnKeyType="next"
        />
        {text.length > 0 ? (
          <Pressable
            accessibilityLabel="Set up task"
            onPress={handleSubmit}
            style={[styles.addButton, { backgroundColor: colors.accent }]}
          >
            <Ionicons name="arrow-up" size={18} color={colors.background} />
          </Pressable>
        ) : focused ? (
          <Pressable
            accessibilityLabel="Dismiss keyboard"
            onPress={() => Keyboard.dismiss()}
            style={styles.dismissButton}
          >
            <Ionicons name="chevron-down" size={20} color={colors.textFaint} />
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  input: {
    flex: 1,
    fontSize: 17,
    paddingVertical: 14,
  },
  addButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
