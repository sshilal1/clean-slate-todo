import {
  StyleSheet,
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';

import { TodoItem } from '@/components/todo-item';
import { TodoInput } from '@/components/todo-input';
import { EmptyState } from '@/components/empty-state';
import { useTheme } from '@/contexts/theme-context';
import { useFont } from '@/contexts/font-context';
import { useTodos } from '@/contexts/todo-context';

export default function TodayScreen() {
  const { todos, addTodo, toggleTodo, removeTodo } = useTodos();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { fontStyle } = useFont();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <Animated.Text
            entering={FadeIn.duration(600)}
            style={[styles.title, { color: colors.text }, fontStyle]}
          >
            Today
          </Animated.Text>
        </View>

        <FlatList
          data={todos}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TodoItem
              todo={item}
              onToggle={toggleTodo}
              onRemove={removeTodo}
            />
          )}
          contentContainerStyle={[
            styles.listContent,
            todos.length === 0 && styles.emptyList,
          ]}
          ListEmptyComponent={<EmptyState />}
          showsVerticalScrollIndicator={false}
        />

        <View style={{ paddingBottom: insets.bottom + 10 }}>
          <TodoInput onAdd={addTodo} />
        </View>
      </KeyboardAvoidingView>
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
    paddingBottom: 24,
  },
  title: {
    fontSize: 34,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyList: {
    flex: 1,
  },
});
