import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useFont } from '@/contexts/font-context';
import { useTheme } from '@/contexts/theme-context';
import { StreakSummary as Streaks } from '@/lib/task-model';

function dayLabel(days: number) {
  return `${days} day${days === 1 ? '' : 's'}`;
}

export function StreakSummary({
  streaks,
  onEditTask,
}: {
  streaks: Streaks;
  onEditTask?: (taskId: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { textSize } = useDisplayPreferences();

  const editTask = (taskId: string) => {
    setVisible(false);
    onEditTask?.(taskId);
  };

  return (
    <>
      <Pressable
        accessibilityLabel={`${dayLabel(streaks.cleanSlate)} clean slate streak, ${dayLabel(streaks.dailyRhythm)} daily rhythm streak`}
        onPress={() => setVisible(true)}
        style={styles.summary}
      >
        <Ionicons name="sparkles-outline" size={15} color={colors.accent} />
        <Text style={[styles.summaryText, { color: colors.textSecondary, fontSize: textSize(13) }, fontStyle]}>
          {dayLabel(streaks.cleanSlate)} clean slate
          <Text style={{ color: colors.textFaint }}>  ·  </Text>
          {dayLabel(streaks.dailyRhythm)} rhythm
        </Text>
      </Pressable>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
          <Pressable style={[styles.card, { backgroundColor: colors.background }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.title, { color: colors.text, fontSize: textSize(25) }, fontStyle]}>Your rhythm</Text>
              <Pressable accessibilityLabel="Close streak details" onPress={() => setVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>
            <Text style={[styles.intro, { color: colors.textSecondary, fontSize: textSize(13) }, fontStyle]}>
              Quiet consistency, counted only on days with something scheduled.
            </Text>

            <View style={[styles.streakRow, { borderBottomColor: colors.surface }]}>
              <Text style={[styles.streakName, { color: colors.text, fontSize: textSize(15) }, fontStyle]}>Clean slate</Text>
              <Text style={[styles.streakValue, { color: colors.accent, fontSize: textSize(15) }, fontStyle]}>
                {dayLabel(streaks.cleanSlate)}
              </Text>
            </View>
            <View style={[styles.streakRow, { borderBottomColor: colors.surface }]}>
              <Text style={[styles.streakName, { color: colors.text, fontSize: textSize(15) }, fontStyle]}>Daily rhythm</Text>
              <Text style={[styles.streakValue, { color: colors.accent, fontSize: textSize(15) }, fontStyle]}>
                {dayLabel(streaks.dailyRhythm)}
              </Text>
            </View>

            {streaks.trackedTasks.map(task => (
              <View key={task.taskId} style={[styles.streakRow, { borderBottomColor: colors.surface }]}>
                <Text style={[styles.streakName, { color: colors.text, fontSize: textSize(15) }, fontStyle]} numberOfLines={1}>
                  {task.text}
                </Text>
                <Text style={[styles.streakValue, { color: colors.accent, fontSize: textSize(15) }, fontStyle]}>
                  {dayLabel(task.streak)}
                </Text>
                {onEditTask && (
                  <Pressable
                    accessibilityLabel={`Edit ${task.text}`}
                    onPress={() => editTask(task.taskId)}
                    style={styles.editButton}
                  >
                    <Ionicons name="ellipsis-horizontal" size={18} color={colors.textFaint} />
                  </Pressable>
                )}
              </View>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 8,
  },
  summaryText: {
    fontSize: 13,
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 18,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 25,
    fontWeight: '400',
  },
  intro: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 12,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  streakName: {
    flex: 1,
    fontSize: 15,
  },
  streakValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  editButton: {
    padding: 4,
    marginLeft: 4,
  },
});
