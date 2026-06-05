import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import {
  addTask as addTaskToState,
  completeListItem,
  deleteTask as deleteTaskFromState,
  formatLocalDate,
  getHistoryDay as getHistoryDayFromState,
  getHistoryEntries,
  getStreakSummary,
  getTaskLists,
  GoalListItem,
  HistoryDay,
  HistoryEntry,
  logGoalProgress,
  migrateStoredState,
  PersistedTaskState,
  reconcileState,
  TaskDefinition,
  TaskInput,
  TaskListItem,
  undoGoalProgress,
  updateTask as updateTaskInState,
} from '@/lib/task-model';
import { playStreakHaptic } from '@/lib/haptics';
import { TODO_STORAGE_KEY } from '@/lib/storage-backup';

type Streaks = ReturnType<typeof getStreakSummary>;

function hasStreakIncremented(before: Streaks, after: Streaks) {
  if (after.cleanSlate > before.cleanSlate) return true;
  if (after.dailyRhythm > before.dailyRhythm) return true;

  const previousTracked = new Map(
    before.trackedTasks.map(task => [task.taskId, task.streak])
  );
  return after.trackedTasks.some(task => task.streak > (previousTracked.get(task.taskId) ?? 0));
}

interface TodoContextType {
  todayItems: TaskListItem[];
  laterItems: TaskListItem[];
  goalItems: GoalListItem[];
  historyEntries: HistoryEntry[];
  taskState: PersistedTaskState;
  streaks: Streaks;
  addTask: (input: TaskInput) => void;
  updateTask: (id: string, input: TaskInput) => void;
  deleteTask: (id: string) => void;
  completeItem: (item: TaskListItem) => void;
  logGoal: (taskId: string) => void;
  undoGoal: (taskId: string) => void;
  getTask: (id: string) => TaskDefinition | undefined;
  getHistoryDay: (date: string) => HistoryDay;
  replaceTaskState: (nextState: PersistedTaskState) => void;
}

const TodoContext = createContext<TodoContextType | undefined>(undefined);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedTaskState>();
  const streakHapticsPlayed = useRef(new Set<string>());

  useEffect(() => {
    AsyncStorage.getItem(TODO_STORAGE_KEY).then(stored => {
      let parsed: unknown;
      try {
        parsed = stored ? JSON.parse(stored) : undefined;
      } catch {
        parsed = undefined;
      }
      setState(migrateStoredState(parsed));
    });
  }, []);

  useEffect(() => {
    if (state) AsyncStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        setState(current => current && reconcileState(current, formatLocalDate()));
      }
    });
    return () => subscription.remove();
  }, []);

  const addTask = useCallback((input: TaskInput) => {
    setState(current => current && addTaskToState(current, input));
  }, []);

  const updateTask = useCallback((id: string, input: TaskInput) => {
    setState(current => current && updateTaskInState(current, id, input));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState(current => current && deleteTaskFromState(current, id));
  }, []);

  const completeItem = useCallback((item: TaskListItem) => {
    setState(current => {
      if (!current) return current;

      const beforeStreaks = getStreakSummary(current);
      const nextState = completeListItem(current, item);
      const afterStreaks = getStreakSummary(nextState);
      const hapticKey = [
        formatLocalDate(),
        item.id,
        afterStreaks.cleanSlate,
        afterStreaks.dailyRhythm,
        ...afterStreaks.trackedTasks.map(task => `${task.taskId}:${task.streak}`),
      ].join(':');
      if (
        nextState !== current &&
        hasStreakIncremented(beforeStreaks, afterStreaks) &&
        !streakHapticsPlayed.current.has(hapticKey)
      ) {
        streakHapticsPlayed.current.add(hapticKey);
        playStreakHaptic();
      }

      return nextState;
    });
  }, []);

  const logGoal = useCallback((taskId: string) => {
    setState(current => current && logGoalProgress(current, taskId));
  }, []);

  const undoGoal = useCallback((taskId: string) => {
    setState(current => current && undoGoalProgress(current, taskId));
  }, []);

  const getTask = useCallback(
    (id: string) => state?.tasks.find(task => task.id === id),
    [state]
  );

  const replaceTaskState = useCallback((nextState: PersistedTaskState) => {
    setState(reconcileState(nextState, formatLocalDate()));
  }, []);

  const value = useMemo(() => {
    if (!state) return undefined;
    const lists = getTaskLists(state);
    return {
      ...lists,
      historyEntries: getHistoryEntries(state),
      taskState: state,
      streaks: getStreakSummary(state),
      addTask,
      updateTask,
      deleteTask,
      completeItem,
      logGoal,
      undoGoal,
      getTask,
      getHistoryDay: (date: string) => getHistoryDayFromState(state, date),
      replaceTaskState,
    };
  }, [
    addTask,
    completeItem,
    deleteTask,
    getTask,
    logGoal,
    replaceTaskState,
    state,
    undoGoal,
    updateTask,
  ]);

  if (!value) return null;
  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodos() {
  const context = useContext(TodoContext);
  if (!context) throw new Error('useTodos must be used within TodoProvider');
  return context;
}
