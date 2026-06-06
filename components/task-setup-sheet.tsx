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
import DateTimePicker from '@react-native-community/datetimepicker';

import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useFont } from '@/contexts/font-context';
import { useTheme } from '@/contexts/theme-context';
import {
  DailySchedule,
  formatLocalDate,
  GoalPeriod,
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

function parseLocalDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

function OptionalDateField({
  label,
  value,
  onChange,
  minimumDate,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minimumDate?: string;
}) {
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { textSize } = useDisplayPreferences();

  if (Platform.OS === 'web') {
    return (
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={colors.textFaint}
        style={[
          styles.dateInput,
          { color: colors.text, backgroundColor: colors.surface, fontSize: textSize(15) },
          fontStyle,
        ]}
      />
    );
  }

  if (!value) {
    return (
      <Pressable
        accessibilityLabel={`Add ${label.toLowerCase()}`}
        onPress={() => onChange(minimumDate ?? formatLocalDate())}
        style={[styles.addDateButton, { backgroundColor: colors.surface }]}
      >
        <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
        <Text style={[styles.addDateText, { color: colors.textSecondary, fontSize: textSize(15) }, fontStyle]}>
          Add date
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.nativeDateRow, { backgroundColor: colors.surface }]}>
      <DateTimePicker
        value={parseLocalDate(value)}
        mode="date"
        display={Platform.OS === 'ios' ? 'compact' : 'default'}
        minimumDate={minimumDate ? parseLocalDate(minimumDate) : undefined}
        accentColor={colors.accent}
        onChange={(_, selectedDate) => {
          if (selectedDate) onChange(formatLocalDate(selectedDate));
        }}
      />
      <Pressable
        accessibilityLabel={`Clear ${label.toLowerCase()}`}
        onPress={() => onChange('')}
        style={styles.clearDateButton}
      >
        <Ionicons name="close-circle-outline" size={20} color={colors.textFaint} />
      </Pressable>
    </View>
  );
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
  const { textSize } = useDisplayPreferences();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.choice,
        { borderColor: selected ? colors.accent : colors.surface },
        selected && { backgroundColor: colors.accentFaint },
      ]}
    >
      <Text style={[styles.choiceText, { color: colors.text, fontSize: textSize(14) }, fontStyle]}>{label}</Text>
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
  const { textSize } = useDisplayPreferences();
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
        <Text style={[styles.checkLabel, { color: colors.text, fontSize: textSize(16) }, fontStyle]}>{label}</Text>
        <Text style={[styles.description, { color: colors.textSecondary, fontSize: textSize(13) }, fontStyle]}>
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
  const { textSize } = useDisplayPreferences();
  const [text, setText] = useState('');
  const [kind, setKind] = useState<TaskKind>('oneTime');
  const [dueDate, setDueDate] = useState('');
  const [schedule, setSchedule] = useState<DailySchedule>('everyday');
  const [dailyUntil, setDailyUntil] = useState('');
  const [accumulate, setAccumulate] = useState(false);
  const [trackStreak, setTrackStreak] = useState(false);
  const [period, setPeriod] = useState<GoalPeriod>('week');
  const [target, setTarget] = useState(2);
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
    setPeriod(task?.period ?? 'week');
    setTarget(task?.target ?? 2);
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
        : kind === 'goal'
          ? { period, target }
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
            <Text style={[styles.title, { color: colors.text, fontSize: textSize(26) }, fontStyle]}>
              {task ? 'Edit task' : 'A little more detail'}
            </Text>
            <TextInput
              accessibilityLabel="Task name"
              value={text}
              onChangeText={setText}
              style={[
                styles.nameInput,
                { color: colors.text, backgroundColor: colors.surface, fontSize: textSize(17) },
                fontStyle,
              ]}
            />

            <Text style={[styles.label, { color: colors.textSecondary, fontSize: textSize(12) }, fontStyle]}>Kind</Text>
            <View style={styles.wrapRow}>
              <Choice label="One time" selected={kind === 'oneTime'} onPress={() => setKind('oneTime')} />
              <Choice label="Daily" selected={kind === 'daily'} onPress={() => setKind('daily')} />
              <Choice label="Goal" selected={kind === 'goal'} onPress={() => setKind('goal')} />
            </View>

            {kind === 'oneTime' ? (
              <>
                <Text style={[styles.label, { color: colors.textSecondary, fontSize: textSize(12) }, fontStyle]}>
                  Due date <Text style={{ color: colors.textFaint }}>optional</Text>
                </Text>
                <OptionalDateField
                  label="Due date"
                  value={dueDate}
                  onChange={setDueDate}
                />
                <Text style={[styles.description, { color: colors.textSecondary, fontSize: textSize(13) }, fontStyle]}>
                  One-time tasks stay with you until they are complete. Future tasks rest quietly in Later.
                </Text>
              </>
            ) : kind === 'goal' ? (
              <>
                <Text style={[styles.label, { color: colors.textSecondary, fontSize: textSize(12) }, fontStyle]}>
                  How often
                </Text>
                <View style={styles.stepperRow}>
                  <Pressable
                    accessibilityLabel="Fewer times"
                    onPress={() => setTarget(value => Math.max(1, value - 1))}
                    style={[styles.stepperButton, { backgroundColor: colors.surface }]}
                  >
                    <Ionicons name="remove" size={20} color={colors.textSecondary} />
                  </Pressable>
                  <Text style={[styles.stepperValue, { color: colors.text, fontSize: textSize(20) }, fontStyle]}>
                    {target}
                  </Text>
                  <Pressable
                    accessibilityLabel="More times"
                    onPress={() => setTarget(value => Math.min(30, value + 1))}
                    style={[styles.stepperButton, { backgroundColor: colors.surface }]}
                  >
                    <Ionicons name="add" size={20} color={colors.textSecondary} />
                  </Pressable>
                  <Text style={[styles.stepperUnit, { color: colors.textSecondary, fontSize: textSize(15) }, fontStyle]}>
                    {target === 1 ? 'time' : 'times'}
                  </Text>
                </View>

                <Text style={[styles.label, { color: colors.textSecondary, fontSize: textSize(12) }, fontStyle]}>Per</Text>
                <View style={styles.row}>
                  <Choice label="Per week" selected={period === 'week'} onPress={() => setPeriod('week')} />
                  <Choice label="Per month" selected={period === 'month'} onPress={() => setPeriod('month')} />
                </View>

                <Text style={[styles.description, { color: colors.textSecondary, fontSize: textSize(13) }, fontStyle]}>
                  Goals rest in a quiet {period === 'week' ? '“This week”' : '“This month”'} area and never block
                  today’s clean slate. Tap to log each time; progress clears when the {period} turns over.
                </Text>
              </>
            ) : (
              <>
                <Text style={[styles.label, { color: colors.textSecondary, fontSize: textSize(12) }, fontStyle]}>Repeat</Text>
                <View style={styles.wrapRow}>
                  <Choice label="Every day" selected={schedule === 'everyday'} onPress={() => setSchedule('everyday')} />
                  <Choice label="Weekdays" selected={schedule === 'weekdays'} onPress={() => setSchedule('weekdays')} />
                  <Choice label="Weekends" selected={schedule === 'weekends'} onPress={() => setSchedule('weekends')} />
                </View>

                <Text style={[styles.label, { color: colors.textSecondary, fontSize: textSize(12) }, fontStyle]}>
                  Daily until <Text style={{ color: colors.textFaint }}>optional</Text>
                </Text>
                <OptionalDateField
                  label="Daily until"
                  value={dailyUntil}
                  onChange={setDailyUntil}
                  minimumDate={formatLocalDate()}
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

            {error ? <Text style={[styles.error, fontStyle, { fontSize: textSize(13) }]}>{error}</Text> : null}

            <Pressable
              accessibilityLabel={task ? 'Save task' : 'Add task'}
              onPress={handleSave}
              style={[styles.saveButton, { backgroundColor: colors.accent }]}
            >
              <Text style={[styles.saveText, { color: colors.background, fontSize: textSize(16) }, fontStyle]}>
                {task ? 'Save changes' : 'Add task'}
              </Text>
            </Pressable>

            {task && onDelete && (
              <Pressable accessibilityLabel="Delete task" onPress={onDelete} style={styles.deleteButton}>
                <Text style={[styles.deleteText, { color: colors.textFaint, fontSize: textSize(14) }, fontStyle]}>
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
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  stepperButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    minWidth: 28,
    textAlign: 'center',
    fontWeight: '500',
  },
  stepperUnit: {
    marginLeft: 2,
  },
  dateInput: {
    borderRadius: 10,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  addDateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  addDateText: {
    fontSize: 15,
  },
  nativeDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingLeft: 8,
    paddingRight: 4,
    marginBottom: 8,
  },
  clearDateButton: {
    padding: 8,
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
