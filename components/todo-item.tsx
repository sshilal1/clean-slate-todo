import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Timing } from '@/constants/theme';
import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useFont } from '@/contexts/font-context';
import { useTheme } from '@/contexts/theme-context';
import { playCompletionHaptic } from '@/lib/haptics';
import { describeDate, TaskListItem } from '@/lib/task-model';

interface TodoItemProps {
  todo: TaskListItem;
  onComplete: (todo: TaskListItem) => void;
  onEdit: (taskId: string) => void;
  quiet?: boolean;
}

export function TodoItem({ todo, onComplete, onEdit, quiet = false }: TodoItemProps) {
  const [completing, setCompleting] = useState(false);
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { textSize } = useDisplayPreferences();
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);
  const height = useSharedValue(todo.dueDate ? 72 : 64);

  const stacked = todo.pendingCount > 1;
  // Cap the visible stack so a large backlog stays calm, not cluttered.
  const stackLayers = Math.min(todo.pendingCount - 1, 2);

  const finishStacked = () => {
    onComplete(todo);
    setCompleting(false);
  };

  const handlePress = () => {
    if (completing) return;
    setCompleting(true);
    playCompletionHaptic();

    // A stacked task clears one repetition and stays in place. Acknowledge the
    // tap with a gentle dim-and-settle rather than the full fade-away.
    if (stacked) {
      opacity.value = withSequence(
        withTiming(0.4, { duration: 200, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 260, easing: Easing.out(Easing.ease) })
      );
      scale.value = withSequence(
        withTiming(0.97, { duration: 200, easing: Easing.out(Easing.ease) }),
        withTiming(
          1,
          { duration: 260, easing: Easing.out(Easing.ease) },
          finished => {
            if (finished) runOnJS(finishStacked)();
          }
        )
      );
      return;
    }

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
      withTiming(
        0,
        {
          duration: Timing.fadeOut * 0.6,
          easing: Easing.inOut(Easing.ease),
        },
        finished => {
          if (finished) runOnJS(onComplete)(todo);
        }
      )
    );
  };

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
    height: height.value,
    marginBottom: height.value > 0 ? 12 : 0,
  }));

  return (
    <Animated.View style={[styles.container, stacked && styles.containerStacked, animatedStyle]}>
      {Array.from({ length: stackLayers }).map((_, index) => (
        <View
          key={index}
          pointerEvents="none"
          style={[
            styles.stackLayer,
            {
              backgroundColor: colors.surface,
              opacity: 0.5 - index * 0.18,
              transform: [
                { translateX: 4 * (index + 1) },
                { translateY: 4 * (index + 1) },
              ],
            },
          ]}
        />
      ))}
      <Pressable
        accessibilityLabel={`${todo.text}${todo.pendingCount > 1 ? `, ${todo.pendingCount} remaining` : ''}`}
        accessibilityHint="Tap to complete. Long press to edit."
        onPress={handlePress}
        onLongPress={() => !completing && onEdit(todo.taskId)}
        style={({ pressed }) => [
          styles.pressable,
          { backgroundColor: colors.surface },
          quiet && styles.quiet,
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.checkbox, { borderColor: colors.textFaint }]}>
          {completing && (
            <View style={[styles.checkboxInner, { backgroundColor: colors.accent }]} />
          )}
        </View>
        <View style={styles.content}>
          <Text
            style={[
              styles.text,
              { color: quiet ? colors.textSecondary : colors.text, fontSize: textSize(17) },
              fontStyle,
              completing && { color: colors.textFaint },
            ]}
            numberOfLines={1}
          >
            {todo.text}
          </Text>
          {todo.dueDate && (
            <Text style={[styles.detail, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
              {describeDate(todo.dueDate)}
            </Text>
          )}
        </View>
        <Pressable
          accessibilityLabel={`Edit ${todo.text}`}
          onPress={event => {
            event.stopPropagation();
            if (!completing) onEdit(todo.taskId);
          }}
          style={styles.editButton}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.textFaint} />
        </Pressable>
        {stacked && (
          <View
            pointerEvents="none"
            style={[styles.badge, { backgroundColor: colors.accentFaint }]}
          >
            <Text style={[styles.badgeText, { color: colors.textSecondary }]}>
              {todo.pendingCount}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 12,
  },
  containerStacked: {
    // Let the offset stack layers peek out behind the card.
    overflow: 'visible',
  },
  stackLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
    zIndex: -1,
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
  },
  quiet: {
    opacity: 0.82,
  },
  pressed: {
    opacity: 0.72,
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
  content: {
    flex: 1,
  },
  text: {
    fontSize: 17,
    fontWeight: '400',
  },
  detail: {
    fontSize: 12,
    marginTop: 3,
  },
  editButton: {
    padding: 6,
    marginLeft: 6,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 8,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
