import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { TaskCard } from '../../components/TaskCard';
import { Chip, EmptyState, Fab, SectionTitle } from '../../components/ui';
import { useResponsive } from '../../hooks/useResponsive';
import { occursOn, sortTasks } from '../../store/selectors';
import { useTaskStore } from '../../store/tasks';
import { useTheme } from '../../theme';
import { todayISO, addDays } from '../../utils/date';

type Filter = 'all' | 'today' | 'upcoming' | 'completed';

export default function TasksScreen() {
  const theme = useTheme();
  const { isWide } = useResponsive();
  const tasks = useTaskStore((s) => s.tasks);
  const categories = useTaskStore((s) => s.categories);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [catFilter, setCatFilter] = useState<string | null>(null);

  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const today = todayISO();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortTasks(
      tasks.filter((t) => {
        if (q && !(t.title.toLowerCase().includes(q) || t.notes.toLowerCase().includes(q))) return false;
        if (catFilter && t.categoryId !== catFilter) return false;
        switch (filter) {
          case 'today':
            return !t.completed && (occursOn(t, today) || (t.date && t.date < today));
          case 'upcoming':
            return !t.completed && !!t.date && t.date > today && !occursOn(t, today);
          case 'completed':
            return t.completed;
          default:
            return true;
        }
      })
    );
  }, [tasks, query, filter, catFilter, today]);

  const counts = useMemo(
    () => ({
      all: tasks.length,
      today: tasks.filter((t) => !t.completed && (occursOn(t, today) || (t.date && t.date < today))).length,
      upcoming: tasks.filter((t) => !t.completed && !!t.date && t.date > today).length,
      completed: tasks.filter((t) => t.completed).length,
    }),
    [tasks, today]
  );

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: `All ${counts.all}` },
    { key: 'today', label: `Today ${counts.today}` },
    { key: 'upcoming', label: `Upcoming ${counts.upcoming}` },
    { key: 'completed', label: `Done ${counts.completed}` },
  ];

  return (
    <Screen theme={theme} scrollPad={isWide ? 24 : 16}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120, paddingTop: 10 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <SectionTitle theme={theme} title="Tasks" subtitle={`${counts.all} total · ${counts.completed} completed`} />

        <View style={[styles.search, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.md }]}>
          <Ionicons name="search" size={18} color={theme.colors.textFaint} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search tasks…"
            placeholderTextColor={theme.colors.textFaint}
            style={[styles.searchInput, { color: theme.colors.text }]}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={theme.colors.textFaint} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 12 }}>
          {filters.map((f) => (
            <Chip key={f.key} theme={theme} label={f.label} active={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </ScrollView>

        {categories.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 10 }}>
            <Chip theme={theme} label="All categories" icon="apps" active={catFilter == null} onPress={() => setCatFilter(null)} />
            {categories.map((c) => (
              <Chip key={c.id} theme={theme} label={c.name} color={c.color} active={catFilter === c.id} onPress={() => setCatFilter(catFilter === c.id ? null : c.id)} />
            ))}
          </ScrollView>
        ) : null}

        <View style={{ marginTop: 18 }}>
          {filtered.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg }]}>
              <EmptyState theme={theme} icon="search-outline" title="No tasks found" message="Try a different filter or create a new task." />
            </View>
          ) : (
            <View style={styles.list}>
              {filtered.map((t) => (
                <TaskCard
                  key={t.id}
                  theme={theme}
                  task={t}
                  category={t.categoryId ? catById[t.categoryId] : null}
                  showDate
                  onPress={() => router.push(`/task/${t.id}`)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {!isWide ? (
        <View style={styles.fabWrap} pointerEvents="box-none">
          <Fab theme={theme} onPress={() => router.push('/task/new')} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, height: 46, borderWidth: StyleSheet.hairlineWidth },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
  list: { gap: 10 },
  emptyCard: { borderWidth: StyleSheet.hairlineWidth },
  fabWrap: { position: 'absolute', right: 18, bottom: 18 },
});
