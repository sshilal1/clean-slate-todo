import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useFont } from '@/contexts/font-context';
import { useTheme } from '@/contexts/theme-context';
import { useTodos } from '@/contexts/todo-context';
import { compareDates, formatLocalDate, LocalDate } from '@/lib/task-model';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function monthKey(date: LocalDate) {
  return date.slice(0, 7);
}

function addMonths(month: string, amount: number) {
  const [year, monthIndex] = month.split('-').map(Number);
  const date = new Date(year, monthIndex - 1 + amount, 1, 12);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function daysInMonth(month: string): LocalDate[] {
  const [year, monthIndex] = month.split('-').map(Number);
  const count = new Date(year, monthIndex, 0).getDate();
  return Array.from({ length: count }, (_, index) =>
    `${year}-${String(monthIndex).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}`
  );
}

function monthLabel(month: string) {
  const [year, monthIndex] = month.split('-').map(Number);
  return new Date(year, monthIndex - 1, 1, 12).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function dateLabel(date: LocalDate) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

function statusText(status: 'paused' | 'complete' | 'incomplete') {
  if (status === 'complete') return 'complete';
  if (status === 'paused') return 'quiet';
  return 'open';
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { textSize } = useDisplayPreferences();
  const { historyEntries, streaks, getHistoryDay } = useTodos();
  const today = formatLocalDate();
  const [viewMonth, setViewMonth] = useState(monthKey(today));
  const [selectedDate, setSelectedDate] = useState<LocalDate>(today);

  const monthDates = useMemo(() => daysInMonth(viewMonth), [viewMonth]);
  const completionCounts = useMemo(() => {
    const counts = new Map<LocalDate, number>();
    historyEntries.forEach(entry => {
      counts.set(entry.completedDate, (counts.get(entry.completedDate) ?? 0) + 1);
    });
    return counts;
  }, [historyEntries]);
  const selectedDay = getHistoryDay(selectedDate);
  const firstWeekday = new Date(
    Number(viewMonth.slice(0, 4)),
    Number(viewMonth.slice(5, 7)) - 1,
    1,
    12
  ).getDay();
  const monthEntries = historyEntries.filter(entry => monthKey(entry.completedDate) === viewMonth);
  const cleanSlateDays = monthDates.filter(
    date => getHistoryDay(date).summary.cleanSlate === 'complete'
  ).length;

  const changeMonth = (amount: number) => {
    const nextMonth = addMonths(viewMonth, amount);
    const nextSelection =
      historyEntries.find(entry => monthKey(entry.completedDate) === nextMonth)?.completedDate ??
      `${nextMonth}-01`;
    setViewMonth(nextMonth);
    setSelectedDate(nextSelection);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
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
            History
          </Animated.Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryPill, { backgroundColor: colors.surface }]}>
            <Text style={[styles.summaryNumber, { color: colors.text, fontSize: textSize(20) }, fontStyle]}>
              {historyEntries.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
              done
            </Text>
          </View>
          <View style={[styles.summaryPill, { backgroundColor: colors.surface }]}>
            <Text style={[styles.summaryNumber, { color: colors.text, fontSize: textSize(20) }, fontStyle]}>
              {streaks.cleanSlate}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
              slate streak
            </Text>
          </View>
          <View style={[styles.summaryPill, { backgroundColor: colors.surface }]}>
            <Text style={[styles.summaryNumber, { color: colors.text, fontSize: textSize(20) }, fontStyle]}>
              {monthEntries.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
              this month
            </Text>
          </View>
        </View>

        <View style={styles.calendar}>
          <View style={styles.monthHeader}>
            <Pressable accessibilityLabel="Previous month" onPress={() => changeMonth(-1)} style={styles.monthButton}>
              <Ionicons name="chevron-back" size={20} color={colors.textSecondary} />
            </Pressable>
            <View style={styles.monthTitleWrap}>
              <Text style={[styles.monthTitle, { color: colors.text, fontSize: textSize(18) }, fontStyle]}>
                {monthLabel(viewMonth)}
              </Text>
              <Text style={[styles.monthMeta, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
                {cleanSlateDays} clean slate {cleanSlateDays === 1 ? 'day' : 'days'}
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Next month"
              onPress={() => changeMonth(1)}
              disabled={compareDates(`${addMonths(viewMonth, 1)}-01`, `${monthKey(today)}-01`) > 0}
              style={({ pressed }) => [styles.monthButton, pressed && { opacity: 0.7 }]}
            >
              <Ionicons
                name="chevron-forward"
                size={20}
                color={
                  compareDates(`${addMonths(viewMonth, 1)}-01`, `${monthKey(today)}-01`) > 0
                    ? colors.textFaint
                    : colors.textSecondary
                }
              />
            </Pressable>
          </View>

          <View style={styles.weekHeader}>
            {WEEKDAYS.map((day, index) => (
              <Text
                key={`${day}-${index}`}
                style={[styles.weekday, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}
              >
                {day}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {Array.from({ length: firstWeekday }).map((_, index) => (
              <View key={`empty-${index}`} style={styles.dayCell} />
            ))}
            {monthDates.map(date => {
              const count = completionCounts.get(date) ?? 0;
              const selected = selectedDate === date;
              const isToday = date === today;
              return (
                <Pressable
                  key={date}
                  accessibilityLabel={`${dateLabel(date)}, ${count} completed`}
                  onPress={() => setSelectedDate(date)}
                  style={[
                    styles.dayCell,
                    styles.dayButton,
                    {
                      borderColor: selected ? colors.accent : 'transparent',
                      backgroundColor: count > 0 ? colors.accentFaint : 'transparent',
                    },
                    isToday && !selected && { borderColor: colors.textFaint },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: count > 0 || selected ? colors.text : colors.textFaint, fontSize: textSize(13) },
                      fontStyle,
                    ]}
                  >
                    {Number(date.slice(8, 10))}
                  </Text>
                  {count > 0 && (
                    <View style={[styles.countDot, { backgroundColor: colors.accent }]}>
                      <Text style={[styles.countText, { color: colors.background, fontSize: textSize(9) }, fontStyle]}>
                        {count}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.dayDetails}>
          <Text style={[styles.dayTitle, { color: colors.text, fontSize: textSize(20) }, fontStyle]}>
            {dateLabel(selectedDate)}
          </Text>
          <View style={styles.statusRow}>
            <Text style={[styles.statusText, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
              clean slate: {statusText(selectedDay.summary.cleanSlate)}
            </Text>
            <Text style={[styles.statusText, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
              rhythm: {statusText(selectedDay.summary.dailyRhythm)}
            </Text>
          </View>

          {selectedDay.entries.length === 0 ? (
            <View style={[styles.emptyBlock, { backgroundColor: colors.surface }]}>
              <Text style={[styles.emptyTitle, { color: colors.textSecondary, fontSize: textSize(17) }, fontStyle]}>
                Nothing recorded here
              </Text>
              <Text style={[styles.emptyText, { color: colors.textFaint, fontSize: textSize(14) }, fontStyle]}>
                Completed tasks will settle into this day after they fade from Today.
              </Text>
            </View>
          ) : (
            <View style={styles.entries}>
              {selectedDay.entries.map(entry => {
                const carried =
                  entry.scheduledDate && entry.scheduledDate !== entry.completedDate
                    ? `from ${entry.scheduledDate}`
                    : entry.kind === 'daily'
                      ? 'daily'
                      : entry.kind === 'goal'
                        ? 'goal'
                        : 'one-time';
                return (
                  <View key={entry.id} style={[styles.entryRow, { backgroundColor: colors.surface }]}>
                    <View style={[styles.entryMark, { backgroundColor: colors.accent }]} />
                    <View style={styles.entryContent}>
                      <Text style={[styles.entryText, { color: colors.text, fontSize: textSize(17) }, fontStyle]}>
                        {entry.text}
                      </Text>
                      <Text style={[styles.entryMeta, { color: colors.textFaint, fontSize: textSize(12) }, fontStyle]}>
                        {carried}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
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
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  backButton: {
    paddingVertical: 6,
    paddingRight: 2,
  },
  title: {
    fontSize: 34,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 30,
  },
  summaryPill: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: '500',
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 12,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  calendar: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
  },
  monthButton: {
    padding: 8,
  },
  monthTitleWrap: {
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '500',
  },
  monthMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 30,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    padding: 3,
  },
  dayButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
  dayText: {
    fontSize: 13,
  },
  countDot: {
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 3,
    paddingHorizontal: 4,
  },
  countText: {
    fontSize: 9,
    fontWeight: '600',
  },
  dayDetails: {
    paddingBottom: 8,
  },
  dayTitle: {
    fontSize: 20,
    fontWeight: '500',
    marginBottom: 6,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 14,
  },
  statusText: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  emptyBlock: {
    borderRadius: 8,
    padding: 18,
  },
  emptyTitle: {
    fontSize: 17,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
  },
  entries: {
    gap: 10,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    padding: 14,
  },
  entryMark: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 12,
  },
  entryContent: {
    flex: 1,
  },
  entryText: {
    fontSize: 17,
    marginBottom: 3,
  },
  entryMeta: {
    fontSize: 12,
  },
});
