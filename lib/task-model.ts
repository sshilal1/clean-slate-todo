export type LocalDate = string;
export type TaskKind = 'oneTime' | 'daily' | 'goal';
export type DailySchedule = 'everyday' | 'weekdays' | 'weekends';
export type GoalPeriod = 'week' | 'month';

export interface TaskDefinition {
  id: string;
  text: string;
  kind: TaskKind;
  createdAt: number;
  createdDate: LocalDate;
  dueDate?: LocalDate;
  schedule?: DailySchedule;
  dailyUntil?: LocalDate;
  accumulate?: boolean;
  trackStreak?: boolean;
  period?: GoalPeriod;
  target?: number;
  completedAt?: number;
  completedDate?: LocalDate;
  archivedAt?: number;
  archivedDate?: LocalDate;
}

export interface DailyOccurrence {
  id: string;
  taskId: string;
  scheduledDate: LocalDate;
  accumulate: boolean;
  trackStreak: boolean;
  completedAt?: number;
  completedDate?: LocalDate;
  dismissedAt?: number;
  dismissedDate?: LocalDate;
}

export interface PersistedTaskState {
  version: 2;
  tasks: TaskDefinition[];
  dailyOccurrences: DailyOccurrence[];
  lastReconciledDate: LocalDate;
}

export interface TaskInput {
  text: string;
  kind: TaskKind;
  dueDate?: LocalDate;
  schedule?: DailySchedule;
  dailyUntil?: LocalDate;
  accumulate?: boolean;
  trackStreak?: boolean;
  period?: GoalPeriod;
  target?: number;
}

export interface TaskListItem {
  id: string;
  taskId: string;
  text: string;
  kind: TaskKind;
  dueDate?: LocalDate;
  dailyUntil?: LocalDate;
  pendingCount: number;
  accumulate: boolean;
}

export interface GoalListItem {
  id: string;
  taskId: string;
  text: string;
  period: GoalPeriod;
  target: number;
  completed: number;
  periodLabel: string;
}

export interface DaySummary {
  cleanSlate: 'paused' | 'complete' | 'incomplete';
  dailyRhythm: 'paused' | 'complete' | 'incomplete';
}

export interface StreakSummary {
  cleanSlate: number;
  dailyRhythm: number;
  trackedTasks: { taskId: string; text: string; streak: number }[];
}

export interface HistoryEntry {
  id: string;
  taskId: string;
  text: string;
  kind: TaskKind;
  completedAt: number;
  completedDate: LocalDate;
  scheduledDate?: LocalDate;
}

export interface HistoryDay {
  date: LocalDate;
  entries: HistoryEntry[];
  summary: DaySummary;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function formatLocalDate(date = new Date()): LocalDate {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidLocalDate(value?: string): value is LocalDate {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function addDays(date: LocalDate, amount: number): LocalDate {
  const [year, month, day] = date.split('-').map(Number);
  return formatLocalDate(new Date(year, month - 1, day + amount, 12));
}

export function compareDates(left: LocalDate, right: LocalDate) {
  return left.localeCompare(right);
}

function eachDate(from: LocalDate, to: LocalDate) {
  const dates: LocalDate[] = [];
  for (let date = from; compareDates(date, to) <= 0; date = addDays(date, 1)) {
    dates.push(date);
  }
  return dates;
}

function dayOfWeek(date: LocalDate) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12).getDay();
}

export function taskRunsOnDate(task: TaskDefinition, date: LocalDate) {
  if (task.kind !== 'daily' || compareDates(task.createdDate, date) > 0) return false;
  if (task.archivedDate && compareDates(task.archivedDate, date) <= 0) return false;
  if (task.dailyUntil && compareDates(task.dailyUntil, date) < 0) return false;

  const weekday = dayOfWeek(date);
  if (task.schedule === 'weekdays') return weekday >= 1 && weekday <= 5;
  if (task.schedule === 'weekends') return weekday === 0 || weekday === 6;
  return true;
}

function startOfWeek(date: LocalDate): LocalDate {
  // Weeks start on Monday so a goal's quiet progress resets with the work week.
  const sinceMonday = (dayOfWeek(date) + 6) % 7;
  return addDays(date, -sinceMonday);
}

function monthBounds(date: LocalDate): { start: LocalDate; end: LocalDate } {
  const [year, month] = date.split('-').map(Number);
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const end = formatLocalDate(new Date(year, month, 0, 12));
  return { start, end };
}

export function periodRange(period: GoalPeriod, date: LocalDate) {
  if (period === 'week') {
    const start = startOfWeek(date);
    return { start, end: addDays(start, 6) };
  }
  return monthBounds(date);
}

export function describePeriod(period: GoalPeriod) {
  return period === 'week' ? 'This week' : 'This month';
}

function goalTaskIds(state: PersistedTaskState) {
  return new Set(
    state.tasks.filter(task => task.kind === 'goal').map(task => task.id)
  );
}

export function countGoalProgress(
  state: PersistedTaskState,
  taskId: string,
  date: LocalDate
) {
  const task = state.tasks.find(item => item.id === taskId);
  if (!task || task.kind !== 'goal') return 0;
  const { start, end } = periodRange(task.period ?? 'week', date);
  return state.dailyOccurrences.filter(
    occurrence =>
      occurrence.taskId === taskId &&
      !occurrence.dismissedAt &&
      occurrence.completedDate &&
      compareDates(occurrence.completedDate, start) >= 0 &&
      compareDates(occurrence.completedDate, end) <= 0
  ).length;
}

export function createEmptyState(today = formatLocalDate()): PersistedTaskState {
  return {
    version: 2,
    tasks: [],
    dailyOccurrences: [],
    lastReconciledDate: today,
  };
}

export function migrateStoredState(stored: unknown, today = formatLocalDate()): PersistedTaskState {
  if (
    stored &&
    typeof stored === 'object' &&
    'version' in stored &&
    stored.version === 2 &&
    'tasks' in stored &&
    Array.isArray(stored.tasks) &&
    'dailyOccurrences' in stored &&
    Array.isArray(stored.dailyOccurrences)
  ) {
    return reconcileState(stored as PersistedTaskState, today);
  }

  if (Array.isArray(stored)) {
    const tasks = stored
      .filter(todo => todo && typeof todo.text === 'string' && !todo.completed)
      .map(todo => {
        const createdAt = typeof todo.createdAt === 'number' ? todo.createdAt : Date.now();
        return {
          id: String(todo.id ?? createId('task')),
          text: todo.text,
          kind: 'oneTime' as const,
          createdAt,
          createdDate: formatLocalDate(new Date(createdAt)),
        };
      });

    return {
      ...createEmptyState(today),
      tasks,
    };
  }

  return createEmptyState(today);
}

function createOccurrence(task: TaskDefinition, date: LocalDate): DailyOccurrence {
  return {
    id: createId(`occurrence-${task.id}-${date}`),
    taskId: task.id,
    scheduledDate: date,
    accumulate: Boolean(task.accumulate),
    trackStreak: Boolean(task.trackStreak),
  };
}

export function reconcileState(state: PersistedTaskState, today = formatLocalDate()) {
  if (compareDates(state.lastReconciledDate, today) >= 0) return state;

  const dailyOccurrences = [...state.dailyOccurrences];

  eachDate(addDays(state.lastReconciledDate, 1), today).forEach(date => {
    state.tasks.forEach(task => {
      const exists = dailyOccurrences.some(
        occurrence =>
          occurrence.taskId === task.id &&
          occurrence.scheduledDate === date &&
          !occurrence.dismissedAt
      );
      if (taskRunsOnDate(task, date) && !exists) {
        dailyOccurrences.push(createOccurrence(task, date));
      }
    });
  });

  return { ...state, dailyOccurrences, lastReconciledDate: today };
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function addTask(
  state: PersistedTaskState,
  input: TaskInput,
  today = formatLocalDate()
) {
  const now = Date.now();
  const task: TaskDefinition = {
    id: createId('task'),
    text: input.text.trim(),
    kind: input.kind,
    createdAt: now,
    createdDate: today,
    ...(input.kind === 'oneTime'
      ? { dueDate: input.dueDate }
      : input.kind === 'goal'
        ? {
            period: input.period ?? 'week',
            target: Math.max(1, Math.round(input.target ?? 1)),
          }
        : {
            schedule: input.schedule ?? 'everyday',
            dailyUntil: input.dailyUntil,
            accumulate: Boolean(input.accumulate),
            trackStreak: Boolean(input.trackStreak),
          }),
  };

  const dailyOccurrences = [...state.dailyOccurrences];
  if (taskRunsOnDate(task, today)) {
    dailyOccurrences.push(createOccurrence(task, today));
  }

  return {
    ...state,
    tasks: [...state.tasks, task],
    dailyOccurrences,
  };
}

export function updateTask(
  state: PersistedTaskState,
  taskId: string,
  input: TaskInput,
  today = formatLocalDate()
) {
  const existing = state.tasks.find(task => task.id === taskId);
  if (!existing) return state;

  const task: TaskDefinition = {
    ...existing,
    text: input.text.trim(),
    kind: input.kind,
    dueDate: input.kind === 'oneTime' ? input.dueDate : undefined,
    schedule: input.kind === 'daily' ? input.schedule ?? 'everyday' : undefined,
    dailyUntil: input.kind === 'daily' ? input.dailyUntil : undefined,
    accumulate: input.kind === 'daily' ? Boolean(input.accumulate) : undefined,
    trackStreak: input.kind === 'daily' ? Boolean(input.trackStreak) : undefined,
    period: input.kind === 'goal' ? input.period ?? 'week' : undefined,
    target:
      input.kind === 'goal' ? Math.max(1, Math.round(input.target ?? 1)) : undefined,
  };

  let dailyOccurrences = state.dailyOccurrences.map(occurrence => {
    if (
      occurrence.taskId === taskId &&
      !occurrence.completedAt &&
      compareDates(occurrence.scheduledDate, today) >= 0
    ) {
      return { ...occurrence, dismissedAt: Date.now(), dismissedDate: today };
    }
    return occurrence;
  });

  if (taskRunsOnDate(task, today)) {
    dailyOccurrences = [
      ...dailyOccurrences,
      createOccurrence(task, today),
    ];
  }

  return {
    ...state,
    tasks: state.tasks.map(item => (item.id === taskId ? task : item)),
    dailyOccurrences,
  };
}

export function deleteTask(
  state: PersistedTaskState,
  taskId: string,
  today = formatLocalDate()
) {
  const now = Date.now();
  return {
    ...state,
    tasks: state.tasks.map(task =>
      task.id === taskId ? { ...task, archivedAt: now, archivedDate: today } : task
    ),
    dailyOccurrences: state.dailyOccurrences.map(occurrence =>
      occurrence.taskId === taskId && !occurrence.completedAt
        ? { ...occurrence, dismissedAt: now, dismissedDate: today }
        : occurrence
    ),
  };
}

function activeTasks(state: PersistedTaskState) {
  return state.tasks.filter(task => !task.archivedAt && !task.completedAt);
}

function openOccurrences(state: PersistedTaskState, taskId: string, today: LocalDate) {
  return state.dailyOccurrences
    .filter(
      occurrence =>
        occurrence.taskId === taskId &&
        !occurrence.completedAt &&
        !occurrence.dismissedAt &&
        compareDates(occurrence.scheduledDate, today) <= 0
    )
    .sort((left, right) => compareDates(left.scheduledDate, right.scheduledDate));
}

export function getTaskLists(state: PersistedTaskState, today = formatLocalDate()) {
  const todayItems: TaskListItem[] = [];
  const laterItems: TaskListItem[] = [];
  const goalItems: GoalListItem[] = [];

  activeTasks(state).forEach(task => {
    if (task.kind === 'goal') {
      const period = task.period ?? 'week';
      goalItems.push({
        id: `goal:${task.id}`,
        taskId: task.id,
        text: task.text,
        period,
        target: Math.max(1, task.target ?? 1),
        completed: countGoalProgress(state, task.id, today),
        periodLabel: describePeriod(period),
      });
      return;
    }

    if (task.kind === 'oneTime') {
      const item: TaskListItem = {
        id: `oneTime:${task.id}`,
        taskId: task.id,
        text: task.text,
        kind: task.kind,
        dueDate: task.dueDate,
        pendingCount: 1,
        accumulate: false,
      };
      if (task.dueDate && compareDates(task.dueDate, today) > 0) laterItems.push(item);
      else todayItems.push(item);
      return;
    }

    const occurrences = openOccurrences(state, task.id, today);
    const carrying = occurrences.filter(occurrence => occurrence.accumulate);
    const todayPending = occurrences.filter(occurrence => occurrence.scheduledDate === today);
    const pending = carrying.length > 0
      ? [...new Map([...carrying, ...todayPending].map(occurrence => [occurrence.id, occurrence])).values()]
      : todayPending;

    if (pending.length > 0) {
      todayItems.push({
        id: `daily:${task.id}`,
        taskId: task.id,
        text: task.text,
        kind: task.kind,
        dailyUntil: task.dailyUntil,
        pendingCount: pending.length,
        accumulate: carrying.length > 0,
      });
    }
  });

  laterItems.sort((left, right) => compareDates(left.dueDate!, right.dueDate!));
  return { todayItems, laterItems, goalItems };
}

export function completeListItem(
  state: PersistedTaskState,
  item: TaskListItem,
  today = formatLocalDate()
) {
  const now = Date.now();
  if (item.kind === 'oneTime') {
    return {
      ...state,
      tasks: state.tasks.map(task =>
        task.id === item.taskId
          ? { ...task, completedAt: now, completedDate: today }
          : task
      ),
    };
  }

  const pending = openOccurrences(state, item.taskId, today);
  const occurrence = item.accumulate
    ? pending.find(candidate => candidate.accumulate || candidate.scheduledDate === today)
    : pending.find(candidate => candidate.scheduledDate === today);
  if (!occurrence) return state;

  return {
    ...state,
    dailyOccurrences: state.dailyOccurrences.map(candidate =>
      candidate.id === occurrence.id
        ? { ...candidate, completedAt: now, completedDate: today }
        : candidate
    ),
  };
}

export function logGoalProgress(
  state: PersistedTaskState,
  taskId: string,
  today = formatLocalDate()
) {
  const task = state.tasks.find(item => item.id === taskId);
  if (!task || task.kind !== 'goal') return state;
  if (countGoalProgress(state, taskId, today) >= Math.max(1, task.target ?? 1)) {
    return state;
  }

  const now = Date.now();
  const log: DailyOccurrence = {
    id: createId(`goal-${taskId}-${today}`),
    taskId,
    scheduledDate: today,
    accumulate: false,
    trackStreak: false,
    completedAt: now,
    completedDate: today,
  };
  return { ...state, dailyOccurrences: [...state.dailyOccurrences, log] };
}

export function undoGoalProgress(
  state: PersistedTaskState,
  taskId: string,
  today = formatLocalDate()
) {
  const task = state.tasks.find(item => item.id === taskId);
  if (!task || task.kind !== 'goal') return state;

  const { start, end } = periodRange(task.period ?? 'week', today);
  const latest = state.dailyOccurrences
    .filter(
      occurrence =>
        occurrence.taskId === taskId &&
        occurrence.completedAt &&
        occurrence.completedDate &&
        compareDates(occurrence.completedDate, start) >= 0 &&
        compareDates(occurrence.completedDate, end) <= 0
    )
    .sort((left, right) => right.completedAt! - left.completedAt!)[0];

  if (!latest) return state;
  return {
    ...state,
    dailyOccurrences: state.dailyOccurrences.filter(
      occurrence => occurrence.id !== latest.id
    ),
  };
}

function taskActiveOnDate(task: TaskDefinition, date: LocalDate) {
  if (compareDates(task.createdDate, date) > 0) return false;
  if (task.archivedDate && compareDates(task.archivedDate, date) <= 0) return false;
  return true;
}

function occurrenceCountsOnDate(occurrence: DailyOccurrence, date: LocalDate) {
  if (compareDates(occurrence.scheduledDate, date) > 0) return false;
  if (occurrence.dismissedDate && compareDates(occurrence.dismissedDate, date) <= 0) return false;
  return true;
}

export function getDaySummary(state: PersistedTaskState, date: LocalDate): DaySummary {
  const oneTime = state.tasks.filter(task => {
    if (task.kind !== 'oneTime' || !taskActiveOnDate(task, date)) return false;
    if (task.dueDate && compareDates(task.dueDate, date) > 0) return false;
    return !task.completedDate || compareDates(task.completedDate, date) >= 0;
  });

  const goalIds = goalTaskIds(state);
  const scheduled = state.dailyOccurrences.filter(
    occurrence =>
      occurrence.scheduledDate === date &&
      !goalIds.has(occurrence.taskId) &&
      occurrenceCountsOnDate(occurrence, date)
  );

  const accumulatingTaskIds = new Set([
    ...scheduled.filter(occurrence => occurrence.accumulate).map(occurrence => occurrence.taskId),
    ...state.dailyOccurrences
      .filter(
        occurrence =>
          occurrence.accumulate &&
          occurrenceCountsOnDate(occurrence, date) &&
          (!occurrence.completedDate || compareDates(occurrence.completedDate, date) > 0)
      )
      .map(occurrence => occurrence.taskId),
  ]);

  const scheduledNormal = scheduled.filter(occurrence => !occurrence.accumulate);
  const dailyActions = scheduledNormal.length + accumulatingTaskIds.size;
  const oneTimeComplete = oneTime.every(task => task.completedDate === date);
  const scheduledNormalComplete = scheduledNormal.every(
    occurrence => occurrence.completedDate === date
  );
  const accumulatingComplete = [...accumulatingTaskIds].every(taskId =>
    state.dailyOccurrences
      .filter(
        occurrence =>
          occurrence.taskId === taskId &&
          occurrence.accumulate &&
          occurrenceCountsOnDate(occurrence, date)
      )
      .every(
        occurrence =>
          Boolean(occurrence.completedDate) &&
          compareDates(occurrence.completedDate!, date) <= 0
      )
  );

  const dailyComplete = scheduled.every(occurrence => occurrence.completedDate === date);

  return {
    cleanSlate:
      oneTime.length + dailyActions === 0
        ? 'paused'
        : oneTimeComplete && scheduledNormalComplete && accumulatingComplete
          ? 'complete'
          : 'incomplete',
    dailyRhythm:
      scheduled.length === 0
        ? 'paused'
        : dailyComplete
          ? 'complete'
          : 'incomplete',
  };
}

function differenceInDays(from: LocalDate, to: LocalDate) {
  const [fromYear, fromMonth, fromDay] = from.split('-').map(Number);
  const [toYear, toMonth, toDay] = to.split('-').map(Number);
  return Math.round(
    (Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay)) /
      DAY_MS
  );
}

function calculateStreak(
  today: LocalDate,
  earliestDate: LocalDate,
  statusForDate: (date: LocalDate) => 'paused' | 'complete' | 'incomplete'
) {
  let streak = 0;
  let date = today;
  let first = true;
  const maxDays = Math.max(differenceInDays(earliestDate, today) + 1, 1);

  for (let checked = 0; checked < maxDays; checked += 1) {
    const status = statusForDate(date);
    if (status === 'complete') streak += 1;
    if (status === 'incomplete' && !first) break;
    date = addDays(date, -1);
    first = false;
  }

  return streak;
}

export function getStreakSummary(
  state: PersistedTaskState,
  today = formatLocalDate()
): StreakSummary {
  const earliestDate =
    state.tasks.reduce<LocalDate | undefined>(
      (earliest, task) =>
        !earliest || compareDates(task.createdDate, earliest) < 0
          ? task.createdDate
          : earliest,
      undefined
    ) ?? today;

  const trackedTasks = state.tasks
    .filter(task => task.kind === 'daily' && task.trackStreak && !task.archivedAt)
    .map(task => ({
      taskId: task.id,
      text: task.text,
      streak: calculateStreak(today, task.createdDate, date => {
        const scheduled = state.dailyOccurrences.filter(
          occurrence =>
            occurrence.taskId === task.id &&
            occurrence.trackStreak &&
            occurrence.scheduledDate === date &&
            occurrenceCountsOnDate(occurrence, date)
        );
        if (scheduled.length === 0) return 'paused';
        return scheduled.every(occurrence => occurrence.completedDate === date)
          ? 'complete'
          : 'incomplete';
      }),
    }));

  return {
    cleanSlate: calculateStreak(today, earliestDate, date => getDaySummary(state, date).cleanSlate),
    dailyRhythm: calculateStreak(
      today,
      earliestDate,
      date => getDaySummary(state, date).dailyRhythm
    ),
    trackedTasks,
  };
}

export function getHistoryEntries(state: PersistedTaskState) {
  const taskById = new Map(state.tasks.map(task => [task.id, task]));
  const completedTasks: HistoryEntry[] = state.tasks
    .filter(task => task.kind === 'oneTime' && task.completedAt && task.completedDate)
    .map(task => ({
      id: `oneTime:${task.id}`,
      taskId: task.id,
      text: task.text,
      kind: task.kind,
      completedAt: task.completedAt!,
      completedDate: task.completedDate!,
    }));

  const completedOccurrences: HistoryEntry[] = state.dailyOccurrences
    .filter(occurrence => occurrence.completedAt && occurrence.completedDate)
    .map(occurrence => ({
      id: `daily:${occurrence.id}`,
      taskId: occurrence.taskId,
      text: taskById.get(occurrence.taskId)?.text ?? 'Completed task',
      kind: taskById.get(occurrence.taskId)?.kind ?? 'daily',
      completedAt: occurrence.completedAt!,
      completedDate: occurrence.completedDate!,
      scheduledDate: occurrence.scheduledDate,
    }));

  return [...completedTasks, ...completedOccurrences].sort((left, right) => {
    if (right.completedDate !== left.completedDate) {
      return compareDates(right.completedDate, left.completedDate);
    }
    return right.completedAt - left.completedAt;
  });
}

export function getHistoryDay(state: PersistedTaskState, date: LocalDate): HistoryDay {
  return {
    date,
    entries: getHistoryEntries(state).filter(entry => entry.completedDate === date),
    summary: getDaySummary(state, date),
  };
}

export function describeDate(date: LocalDate, today = formatLocalDate()) {
  if (date === today) return 'Today';
  if (date === addDays(today, 1)) return 'Tomorrow';
  if (compareDates(date, today) < 0) return 'Past due';

  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
