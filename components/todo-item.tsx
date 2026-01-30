import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { Timing } from '@/constants/theme';
import { useTheme } from '@/contexts/theme-context';
import { useFont } from '@/contexts/font-context';
import { Todo } from '@/contexts/todo-context';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onRemove }: TodoItemProps) {
  const { colors } = useTheme();
  const { fontStyle } = useFont();

  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);
  const height = useSharedValue(56);

  const handlePress = () => {
    if (todo.completed) return;

    onToggle(todo.id);

    // Peaceful fade out animation
    opacity.value = withDelay(
      Timing.fadeOutDelay,
      withTiming(0, {
        duration: Timing.fadeOut,
        easing: Easing.out(Easing.ease),
      })
    );

    scale.value = withDelay(
      Timing.fadeOutDelay,
      withTiming(0.98, {
        duration: Timing.fadeOut,
        easing: Easing.out(Easing.ease),
      })
    );

    height.value = withDelay(
      Timing.fadeOutDelay + Timing.fadeOut * 0.5,
      withTiming(0, {
        duration: Timing.fadeOut * 0.6,
        easing: Easing.inOut(Easing.ease),
      }, (finished) => {
        if (finished) {
          runOnJS(onRemove)(todo.id);
        }
      })
    );
  };

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
    height: height.value,
    marginBottom: height.value > 0 ? 12 : 0,
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.pressable,
          { backgroundColor: colors.surface },
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.checkbox, { borderColor: colors.textFaint }]}>
          {todo.completed && (
            <View style={[styles.checkboxInner, { backgroundColor: colors.accent }]} />
          )}
        </View>
        <Animated.Text
          style={[
            styles.text,
            { color: colors.text },
            fontStyle,
            todo.completed && { color: colors.textFaint },
          ]}
          numberOfLines={1}
        >
          {todo.text}
        </Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
  },
  pressed: {
    opacity: 0.8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  text: {
    fontSize: 17,
    flex: 1,
    fontWeight: '400',
  },
});
