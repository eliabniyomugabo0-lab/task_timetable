import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTaskStore } from '../store/tasks';
import { subtaskProgress } from '../store/selectors';
import { priorityColors, type Theme } from '../theme';
import type { Category, Task } from '../types';
import { formatRange, isOverdue, relativeDayLabel } from '../utils/date';

export function TaskCard({
  theme,
  task,
  category,
  onPress,
  showDate = false,
  compact = false,
}: {
  theme: Theme;
  task: Task;
  category?: Category | null;
  onPress?: () => void;
  showDate?: boolean;
  compact?: boolean;
}) {
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const pColor = priorityColors[task.priority][theme.dark ? 'dark' : 'light'];
  const { done, total } = subtaskProgress(task);
  const overdue = !task.completed && isOverdue(task.date);
  const time = formatRange(task.startTime, task.endTime);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          opacity: pressed ? 0.9 : 1,
          paddingVertical: compact ? 10 : 14,
        },
      ]}
    >
      <View style={[styles.priorityBar, { backgroundColor: task.completed ? theme.colors.border : pColor }]} />

      <Pressable
        hitSlop={8}
        onPress={() => toggleTask(task.id, task.completed ? 'all' : 'instance')}
        style={({ pressed }) => [
          styles.checkbox,
          {
            borderColor: task.completed ? theme.colors.success : pressed ? theme.colors.primary : theme.colors.textFaint,
            backgroundColor: task.completed ? theme.colors.success : 'transparent',
            opacity: pressed ? 0.7 : 1,
          },
        ]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
      >
        {task.completed ? <Ionicons name="checkmark" size={15} color="#fff" /> : null}
      </Pressable>

      <View style={styles.body}>
        <Text
          numberOfLines={2}
          style={[
            styles.title,
            { color: task.completed ? theme.colors.textFaint : theme.colors.text },
            task.completed && styles.done,
          ]}
        >
          {task.title}
        </Text>

        <View style={styles.metaRow}>
          {category ? (
            <View style={[styles.metaPill, { backgroundColor: `${category.color}1A` }]}>
              <View style={[styles.dot, { backgroundColor: category.color }]} />
              <Text style={[styles.metaText, { color: category.color }]}>{category.name}</Text>
            </View>
          ) : null}

          {time ? (
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={13} color={theme.colors.textMuted} />
              <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>{time}</Text>
            </View>
          ) : null}

          {showDate && task.date ? (
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={13} color={overdue ? theme.colors.danger : theme.colors.textMuted} />
              <Text style={[styles.metaText, { color: overdue ? theme.colors.danger : theme.colors.textMuted }]}>
                {relativeDayLabel(task.date)}
              </Text>
            </View>
          ) : null}

          {task.recurrence !== 'none' ? (
            <Ionicons name="repeat" size={13} color={theme.colors.textFaint} />
          ) : null}

          {total > 0 ? (
            <View style={styles.metaItem}>
              <Ionicons
                name={done === total ? 'checkmark-done' : 'list-outline'}
                size={13}
                color={done === total ? theme.colors.success : theme.colors.textMuted}
              />
              <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>
                {done}/{total}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 0,
    paddingRight: 14,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  priorityBar: { width: 4, alignSelf: 'stretch', marginRight: 10 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  body: { flex: 1, gap: 6 },
  title: { fontSize: 15.5, fontWeight: '600', lineHeight: 21 },
  done: { textDecorationLine: 'line-through' },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  metaPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4, marginRight: 5 },
  metaText: { fontSize: 12, fontWeight: '600' },
});
