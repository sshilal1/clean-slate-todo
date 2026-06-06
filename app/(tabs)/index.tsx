import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { GoalItem } from '@/components/goal-item';
import { StreakSummary } from '@/components/streak-summary';
import { TaskSetupSheet } from '@/components/task-setup-sheet';
import { TodoInput } from '@/components/todo-input';
import { TodoItem } from '@/components/todo-item';
import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useFont } from '@/contexts/font-context';
import { useTheme } from '@/contexts/theme-context';
import { useTodos } from '@/contexts/todo-context';
import { TaskInput } from '@/lib/task-model';

export default function TodayScreen() {
  const {
    todayItems,
    laterItems,
    goalItems,
    streaks,
    addTask,
    updateTask,
    deleteTask,
    completeItem,
    logGoal,
    undoGoal,
    getTask,
  } = useTodos();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { displayHeading, displayPrompt, textSize } = useDisplayPreferences();
  const [sheetVisible, setSheetVisible] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string>();
  const editingTask = editingTaskId ? getTask(editingTaskId) : undefined;

  const openNewTask = (text: string) => {
    setEditingTaskId(undefined);
    setNewTaskText(text);
    setSheetVisible(true);
  };

  const openEditTask = (taskId: string) => {
    setEditingTaskId(taskId);
    setNewTaskText('');
    setSheetVisible(true);
  };

  const closeSheet = () => {
    setSheetVisible(false);
    setEditingTaskId(undefined);
    setNewTaskText('');
  };

  const saveTask = (input: TaskInput) => {
    if (editingTaskId) updateTask(editingTaskId, input);
    else addTask(input);
    closeSheet();
  };

  const removeTask = () => {
    if (editingTaskId) deleteTask(editingTaskId);
    closeSheet();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <View style={styles.headerRow}>
            <Animated.Text
              entering={FadeIn.duration(600)}
              style={[styles.title, { color: colors.text, fontSize: textSize(34) }, fontStyle]}
              numberOfLines={1}
            >
              {displayHeading}
            </Animated.Text>
            <View style={styles.headerActions}>
              <Pressable
                accessibilityLabel="History"
                onPress={() => router.push('/history')}
                style={styles.headerButton}
              >
                <Ionicons name="time-outline" size={22} color={colors.textSecondary} />
              </Pressable>
              <Pressable
                accessibilityLabel="Settings"
                onPress={() => router.push('/settings')}
                style={styles.headerButton}
              >
                <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>
          <StreakSummary streaks={streaks} onEditTask={openEditTask} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {todayItems.length === 0 ? (
            <View style={styles.emptyWrap}>
              <EmptyState text={laterItems.length > 0 ? 'Clear for today' : 'A clean slate'} />
            </View>
          ) : (
            <View>
              {todayItems.map(item => (
                <TodoItem
                  key={item.id}
                  todo={item}
                  onComplete={completeItem}
                  onEdit={openEditTask}
                />
              ))}
            </View>
          )}

          {/* When today has tasks, keep the quiet goal/Later sections resting at the
              bottom instead of riding up under the list. The empty state already
              fills this space on a clean slate. */}
          {todayItems.length > 0 && (goalItems.length > 0 || laterItems.length > 0) && (
            <View style={styles.bottomSpacer} />
          )}

          {goalItems.length > 0 &&
            (['week', 'month'] as const).map(period => {
              const periodGoals = goalItems.filter(goal => goal.period === period);
              if (periodGoals.length === 0) return null;
              return (
                <View key={period} style={styles.goals}>
                  <Text
                    style={[styles.sectionTitle, { color: colors.textFaint, fontSize: textSize(13) }, fontStyle]}
                  >
                    {period === 'week' ? 'This week' : 'This month'}
                  </Text>
                  {periodGoals.map(goal => (
                    <GoalItem
                      key={goal.id}
                      goal={goal}
                      onLog={logGoal}
                      onUndo={undoGoal}
                      onEdit={openEditTask}
                    />
                  ))}
                </View>
              );
            })}

          {laterItems.length > 0 && (
            <View style={styles.later}>
              <Text style={[styles.sectionTitle, { color: colors.textFaint, fontSize: textSize(13) }, fontStyle]}>Later</Text>
              {laterItems.map(item => (
                <TodoItem
                  key={item.id}
                  todo={item}
                  onComplete={completeItem}
                  onEdit={openEditTask}
                  quiet
                />
              ))}
            </View>
          )}
        </ScrollView>

        <View style={{ paddingBottom: insets.bottom + 10 }}>
          <TodoInput onConfigure={openNewTask} placeholder={displayPrompt} />
        </View>
      </KeyboardAvoidingView>

      <TaskSetupSheet
        visible={sheetVisible}
        initialText={newTaskText}
        task={editingTask}
        onClose={closeSheet}
        onSave={saveTask}
        onDelete={editingTask ? removeTask : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    fontSize: 34,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerButton: {
    padding: 6,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  emptyWrap: {
    minHeight: 260,
    flexGrow: 1,
  },
  bottomSpacer: {
    flexGrow: 1,
    minHeight: 22,
  },
  goals: {
    paddingTop: 22,
  },
  later: {
    paddingTop: 22,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
});
