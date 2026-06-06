import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useFont } from '@/contexts/font-context';
import { useTheme } from '@/contexts/theme-context';
import { playCompletionHaptic } from '@/lib/haptics';
import { GoalListItem } from '@/lib/task-model';

const UNDO_WINDOW_MS = 4000;
// Beyond this, a row of dots stops feeling calm; fall back to the count text alone.
const MAX_DOTS = 8;

interface GoalItemProps {
  goal: GoalListItem;
  onLog: (taskId: string) => void;
  onUndo: (taskId: string) => void;
  onEdit: (taskId: string) => void;
}

export function GoalItem({ goal, onLog, onUndo, onEdit }: GoalItemProps) {
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { textSize } = useDisplayPreferences();
  const [showUndo, setShowUndo] = useState(false);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  const complete = goal.completed >= goal.target;
  const period = goal.periodLabel.toLowerCase();

  useEffect(() => {
    return () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    };
  }, []);

  const armUndo = () => {
    setShowUndo(true);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setShowUndo(false), UNDO_WINDOW_MS);
  };

  const handleLog = () => {
    if (complete) return;
    playCompletionHaptic();
    armUndo();

    // Acknowledge the tap with the same gentle dim-and-settle a stacked task uses,
    // then commit the log so the count ticks up as the card resettles.
    opacity.value = withSequence(
      withTiming(0.55, { duration: 180, easing: Easing.out(Easing.ease) }),
      withTiming(1, { duration: 240, easing: Easing.out(Easing.ease) })
    );
    scale.value = withSequence(
      withTiming(0.98, { duration: 180, easing: Easing.out(Easing.ease) }),
      withTiming(1, { duration: 240, easing: Easing.out(Easing.ease) }, finished => {
        if (finished) runOnJS(onLog)(goal.taskId);
      })
    );
  };

  const handleUndo = () => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setShowUndo(false);
    onUndo(goal.taskId);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.wrap, animatedStyle]}>
      <Pressable
        accessibilityLabel={`${goal.text}, ${goal.completed} of ${goal.target} ${period}`}
        accessibilityHint={
          complete ? 'Goal complete. Long press to edit.' : 'Tap to log one. Long press to edit.'
        }
        onPress={handleLog}
        onLongPress={() => onEdit(goal.taskId)}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: colors.surface },
          complete && styles.cardComplete,
          pressed && !complete && styles.pressed,
        ]}
      >
        <View style={styles.content}>
          <Text
            style={[
              styles.text,
              { color: complete ? colors.textSecondary : colors.text, fontSize: textSize(17) },
              fontStyle,
            ]}
            numberOfLines={1}
          >
            {goal.text}
          </Text>
          <Text style={[styles.detail, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
            {complete ? `Done · ${period}` : `${goal.completed} of ${goal.target} · ${period}`}
          </Text>
        </View>

        {showUndo ? (
          <Pressable
            accessibilityLabel={`Undo ${goal.text}`}
            onPress={event => {
              event.stopPropagation();
              handleUndo();
            }}
            hitSlop={8}
            style={styles.undoButton}
          >
            <Text style={[styles.undoText, { color: colors.textSecondary, fontSize: textSize(13) }, fontStyle]}>
              Undo
            </Text>
          </Pressable>
        ) : complete ? (
          <Ionicons name="checkmark" size={18} color={colors.accent} style={styles.statusIcon} />
        ) : goal.target <= MAX_DOTS ? (
          <View style={styles.dots}>
            {Array.from({ length: goal.target }).map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  { backgroundColor: index < goal.completed ? colors.accent : colors.accentFaint },
                ]}
              />
            ))}
          </View>
        ) : null}

        <Pressable
          accessibilityLabel={`Edit ${goal.text}`}
          onPress={event => {
            event.stopPropagation();
            onEdit(goal.taskId);
          }}
          hitSlop={6}
          style={styles.editButton}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.textFaint} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  cardComplete: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.72,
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
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginHorizontal: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusIcon: {
    marginHorizontal: 8,
  },
  undoButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  undoText: {
    fontSize: 13,
  },
  editButton: {
    padding: 6,
    marginLeft: 2,
  },
});
