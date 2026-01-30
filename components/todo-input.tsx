import { useState } from 'react';
import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '@/contexts/theme-context';
import { useFont } from '@/contexts/font-context';

interface TodoInputProps {
  onAdd: (text: string) => void;
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState('');
  const { colors } = useTheme();
  const { fontStyle } = useFont();

  const scale = useSharedValue(1);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    // Gentle pulse feedback
    scale.value = withSpring(0.98, { damping: 15 }, () => {
      scale.value = withSpring(1, { damping: 15 });
    });

    onAdd(trimmed);
    setText('');
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={[styles.inputWrapper, { backgroundColor: colors.surface }]}>
        <TextInput
          style={[styles.input, { color: colors.text }, fontStyle]}
          value={text}
          onChangeText={setText}
          placeholder="What needs your attention?"
          placeholderTextColor={colors.textFaint}
          onSubmitEditing={handleSubmit}
          returnKeyType="done"
          blurOnSubmit={false}
        />
        {text.length > 0 && (
          <Pressable onPress={handleSubmit} style={styles.addButton}>
            <View style={[styles.addIcon, { backgroundColor: colors.accent }]} />
          </Pressable>
        )}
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
    padding: 8,
  },
  addIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});
