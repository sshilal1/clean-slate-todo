import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useFont } from '@/contexts/font-context';
import { useTheme } from '@/contexts/theme-context';
import {
  DailySchedule,
  formatLocalDate,
  isValidLocalDate,
  TaskDefinition,
  TaskInput,
  TaskKind,
} from '@/lib/task-model';

interface TaskSetupSheetProps {
  visible: boolean;
  initialText?: string;
  task?: TaskDefinition;
  onClose: () => void;
  onSave: (input: TaskInput) => void;
  onDelete?: () => void;
}

function Choice({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.choice,
        { borderColor: selected ? colors.accent : colors.surface },
        selected && { backgroundColor: colors.accentFaint },
      ]}
    >
      <Text style={[styles.choiceText, { color: colors.text }, fontStyle]}>{label}</Text>
    </Pressable>
  );
}

function CheckRow({
  label,
  description,
  checked,
  onPress,
}: {
  label: string;
  description: string;
  checked: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  return (
    <Pressable onPress={onPress} style={styles.checkRow}>
      <View
        style={[
          styles.check,
          { borderColor: checked ? colors.accent : colors.textFaint },
          checked && { backgroundColor: colors.accent },
        ]}
      >
        {checked && <Ionicons name="checkmark" size={14} color={colors.background} />}
      </View>
      <View style={styles.checkContent}>
        <Text style={[styles.checkLabel, { color: colors.text }, fontStyle]}>{label}</Text>
        <Text style={[styles.description, { color: colors.textSecondary }, fontStyle]}>
          {description}
        </Text>
      </View>
    </Pressable>
  );
}

export function TaskSetupSheet({
  visible,
  initialText = '',
  task,
  onClose,
  onSave,
  onDelete,
}: TaskSetupSheetProps) {
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const [text, setText] = useState('');
  const [kind, setKind] = useState<TaskKind>('oneTime');
  const [dueDate, setDueDate] = useState('');
  const [schedule, setSchedule] = useState<DailySchedule>('everyday');
  const [dailyUntil, setDailyUntil] = useState('');
  const [accumulate, setAccumulate] = useState(false);
  const [trackStreak, setTrackStreak] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setText(task?.text ?? initialText);
    setKind(task?.kind ?? 'oneTime');
    setDueDate(task?.dueDate ?? '');
    setSchedule(task?.schedule ?? 'everyday');
    setDailyUntil(task?.dailyUntil ?? '');
    setAccumulate(Boolean(task?.accumulate));
    setTrackStreak(Boolean(task?.trackStreak));
    setError('');
  }, [initialText, task, visible]);

  const handleSave = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Give this task a short name.');
      return;
    }
    if (kind === 'oneTime' && dueDate && !isValidLocalDate(dueDate)) {
      setError('Use YYYY-MM-DD for the due date.');
      return;
    }
    if (kind === 'daily' && dailyUntil) {
      if (!isValidLocalDate(dailyUntil)) {
        setError('Use YYYY-MM-DD for the end date.');
        return;
      }
      if (dailyUntil < formatLocalDate()) {
        setError('The end date cannot be in the past.');
        return;
      }
    }

    onSave({
      text: trimmed,
      kind,
      ...(kind === 'oneTime'
        ? { dueDate: dueDate || undefined }
        : {
            schedule,
            dailyUntil: dailyUntil || undefined,
            accumulate,
            trackStreak,
          }),
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.background }]}>
          <View style={[styles.handle, { backgroundColor: colors.textFaint }]} />
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.title, { color: colors.text }, fontStyle]}>
              {task ? 'Edit task' : 'A little more detail'}
            </Text>
            <TextInput
              accessibilityLabel="Task name"
              value={text}
              onChangeText={setText}
              style={[
                styles.nameInput,
                { color: colors.text, backgroundColor: colors.surface },
                fontStyle,
              ]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }, fontStyle]}>Kind</Text>
            <View style={styles.row}>
              <Choice label="One time" selected={kind === 'oneTime'} onPress={() => setKind('oneTime')} />
              <Choice label="Daily" selected={kind === 'daily'} onPress={() => setKind('daily')} />
            </View>

            {kind === 'oneTime' ? (
              <>
                <Text style={[styles.label, { color: colors.textSecondary }, fontStyle]}>
                  Due date <Text style={{ color: colors.textFaint }}>optional</Text>
                </Text>
                <TextInput
                  accessibilityLabel="Due date"
                  value={dueDate}
                  onChangeText={setDueDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textFaint}
                  style={[
                    styles.dateInput,
                    { color: colors.text, backgroundColor: colors.surface },
                    fontStyle,
                  ]}
                />
                <Text style={[styles.description, { color: colors.textSecondary }, fontStyle]}>
                  One-time tasks stay with you until they are complete. Future tasks rest quietly in Later.
                </Text>
              </>
            ) : (
              <>
                <Text style={[styles.label, { color: colors.textSecondary }, fontStyle]}>Repeat</Text>
                <View style={styles.wrapRow}>
                  <Choice label="Every day" selected={schedule === 'everyday'} onPress={() => setSchedule('everyday')} />
                  <Choice label="Weekdays" selected={schedule === 'weekdays'} onPress={() => setSchedule('weekdays')} />
                  <Choice label="Weekends" selected={schedule === 'weekends'} onPress={() => setSchedule('weekends')} />
                </View>

                <Text style={[styles.label, { color: colors.textSecondary }, fontStyle]}>
                  Daily until <Text style={{ color: colors.textFaint }}>optional</Text>
                </Text>
                <TextInput
                  accessibilityLabel="Daily until"
                  value={dailyUntil}
                  onChangeText={setDailyUntil}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textFaint}
                  style={[
                    styles.dateInput,
                    { color: colors.text, backgroundColor: colors.surface },
                    fontStyle,
                  ]}
                />

                <CheckRow
                  label="Accumulating daily"
                  description='Miss "Meditate" twice and the next day shows "Meditate x3". Each check clears one.'
                  checked={accumulate}
                  onPress={() => setAccumulate(value => !value)}
                />
                <CheckRow
                  label="Track this task's streak"
                  description="Keep a quiet streak for this daily task on its scheduled days."
                  checked={trackStreak}
                  onPress={() => setTrackStreak(value => !value)}
                />
              </>
            )}

            {error ? <Text style={[styles.error, fontStyle]}>{error}</Text> : null}

            <Pressable
              accessibilityLabel={task ? 'Save task' : 'Add task'}
              onPress={handleSave}
              style={[styles.saveButton, { backgroundColor: colors.accent }]}
            >
              <Text style={[styles.saveText, { color: colors.background }, fontStyle]}>
                {task ? 'Save changes' : 'Add task'}
              </Text>
            </Pressable>

            {task && onDelete && (
              <Pressable accessibilityLabel="Delete task" onPress={onDelete} style={styles.deleteButton}>
                <Text style={[styles.deleteText, { color: colors.textFaint }, fontStyle]}>
                  Delete task
                </Text>
              </Pressable>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.24)',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    opacity: 0.55,
    marginBottom: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: '400',
    marginBottom: 16,
  },
  nameInput: {
    borderRadius: 12,
    fontSize: 17,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 12,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  choiceText: {
    fontSize: 14,
  },
  dateInput: {
    borderRadius: 10,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  checkRow: {
    flexDirection: 'row',
    marginTop: 20,
  },
  check: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkContent: {
    flex: 1,
  },
  checkLabel: {
    fontSize: 16,
    marginBottom: 3,
  },
  error: {
    color: '#A47D7D',
    fontSize: 13,
    marginTop: 18,
  },
  saveButton: {
    alignItems: 'center',
    borderRadius: 12,
    marginTop: 24,
    paddingVertical: 14,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    alignItems: 'center',
    paddingTop: 18,
    paddingBottom: 4,
  },
  deleteText: {
    fontSize: 14,
  },
});
