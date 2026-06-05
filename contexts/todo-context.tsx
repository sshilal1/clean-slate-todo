import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
  HistoryDay,
  HistoryEntry,
  migrateStoredState,
  PersistedTaskState,
  reconcileState,
  TaskDefinition,
  TaskInput,
  TaskListItem,
  updateTask as updateTaskInState,
} from '@/lib/task-model';

interface TodoContextType {
  todayItems: TaskListItem[];
  laterItems: TaskListItem[];
  historyEntries: HistoryEntry[];
  streaks: ReturnType<typeof getStreakSummary>;
  addTask: (input: TaskInput) => void;
  updateTask: (id: string, input: TaskInput) => void;
  deleteTask: (id: string) => void;
  completeItem: (item: TaskListItem) => void;
  getTask: (id: string) => TaskDefinition | undefined;
  getHistoryDay: (date: string) => HistoryDay;
}

const TodoContext = createContext<TodoContextType | undefined>(undefined);
const STORAGE_KEY = '@clean_slate_todos';

export function TodoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedTaskState>();

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(stored => {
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
    if (state) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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
    setState(current => current && completeListItem(current, item));
  }, []);

  const getTask = useCallback(
    (id: string) => state?.tasks.find(task => task.id === id),
    [state]
  );

  const value = useMemo(() => {
    if (!state) return undefined;
    const lists = getTaskLists(state);
    return {
      ...lists,
      historyEntries: getHistoryEntries(state),
      streaks: getStreakSummary(state),
      addTask,
      updateTask,
      deleteTask,
      completeItem,
      getTask,
      getHistoryDay: (date: string) => getHistoryDayFromState(state, date),
    };
  }, [addTask, completeItem, deleteTask, getTask, state, updateTask]);

  if (!value) return null;
  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodos() {
  const context = useContext(TodoContext);
  if (!context) throw new Error('useTodos must be used within TodoProvider');
  return context;
}
