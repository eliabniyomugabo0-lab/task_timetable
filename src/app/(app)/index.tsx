import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Fab, ProgressBar, SectionTitle, EmptyState } from '../../components/ui';
import { Screen } from '../../components/Screen';
import { TaskCard } from '../../components/TaskCard';
import { useResponsive } from '../../hooks/useResponsive';
import { useTaskStore } from '../../store/tasks';
import { occursOn, sortTasks } from '../../store/selectors';
import { useTheme } from '../../theme';
import { formatLongDate, todayISO } from '../../utils/date';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function TodayScreen() {
  const theme = useTheme();
  const { isWide } = useResponsive();
  const tasks = useTaskStore((s) => s.tasks);
  const categories = useTaskStore((s) => s.categories);
  const today = todayISO();

  const { scheduled, overdue, doneCount, total } = useMemo(() => {
    const todays = tasks.filter((t) => occursOn(t, today));
    const overdueList = tasks.filter((t) => !t.completed && t.date && t.date < today && t.recurrence === 'none');
    return {
      scheduled: sortTasks(todays),
      overdue: sortTasks(overdueList),
      doneCount: todays.filter((t) => t.completed).length,
      total: todays.length,
    };
  }, [tasks, today]);

  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const progress = total ? doneCount / total : 0;
  const hour = new Date().getHours();
  const nowLine = `${`${hour % 12 || 12}`.padStart(1, '0')}:00 ${hour < 12 ? 'AM' : 'PM'}`;

  return (
    <Screen theme={theme} scrollPad={isWide ? 24 : 16}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120, paddingTop: 10 }} showsVerticalScrollIndicator={false}>
        <Text style={[styles.greet, { color: theme.colors.textMuted }]}>{greeting()}</Text>
        <Text style={[styles.date, { color: theme.colors.text }]}>{formatLongDate(today)}</Text>

        <Pressable
          onPress={() => router.push('/task/new')}
          style={({ pressed }) => [
            styles.hero,
            {
              backgroundColor: theme.colors.primary,
              borderRadius: theme.radius.xl,
              opacity: pressed ? 0.95 : 1,
            },
            theme.shadow,
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.heroLabel}>{doneCount === total && total > 0 ? 'All done for today 🎉' : 'Your day at a glance'}</Text>
            <Text style={styles.heroBig}>
              {doneCount}
              <Text style={styles.heroSmall}> / {total} tasks complete</Text>
            </Text>
            <View style={styles.heroBarWrap}>
              <View style={[styles.heroBar, { backgroundColor: 'rgba(255,255,255,0.28)' }]}>
                <View style={[styles.heroBarFill, { width: `${progress * 100}%` }]} />
              </View>
            </View>
          </View>
          <View style={styles.heroCta}>
            <Ionicons name="add" size={26} color={theme.colors.onPrimary} />
          </View>
        </Pressable>

        {overdue.length > 0 ? (
          <View style={{ marginTop: 22 }}>
            <SectionTitle
              theme={theme}
              title="Overdue"
              subtitle={`${overdue.length} task${overdue.length > 1 ? 's' : ''} need attention`}
              right={<Ionicons name="alert-circle" size={22} color={theme.colors.danger} />}
            />
            <View style={styles.list}>
              {overdue.map((t) => (
                <TaskCard key={t.id} theme={theme} task={t} category={t.categoryId ? catById[t.categoryId] : null} showDate onPress={() => router.push(`/task/${t.id}`)} />
              ))}
            </View>
          </View>
        ) : null}

        <View style={{ marginTop: 22 }}>
          <SectionTitle
            theme={theme}
            title="Today's schedule"
            subtitle={total ? `${total - doneCount} remaining · now ${nowLine}` : 'Nothing planned yet'}
          />
          {scheduled.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg }]}>
              <EmptyState
                theme={theme}
                icon="sunny-outline"
                title="A clear day"
                message="No tasks scheduled for today. Tap + to plan something."
              />
            </View>
          ) : (
            <View style={styles.list}>
              {scheduled.map((t) => (
                <TaskCard key={t.id} theme={theme} task={t} category={t.categoryId ? catById[t.categoryId] : null} onPress={() => router.push(`/task/${t.id}`)} />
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
  greet: { fontSize: 14, fontWeight: '600' },
  date: { fontSize: 26, fontWeight: '800', letterSpacing: -0.6, marginTop: 2, marginBottom: 16 },
  hero: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  heroLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  heroBig: { color: '#fff', fontSize: 30, fontWeight: '800', marginTop: 4 },
  heroSmall: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },
  heroBarWrap: { marginTop: 14 },
  heroBar: { height: 7, borderRadius: 7, overflow: 'hidden', width: '85%' },
  heroBarFill: { height: 7, borderRadius: 7, backgroundColor: '#fff' },
  heroCta: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  list: { gap: 10 },
  emptyCard: { borderWidth: StyleSheet.hairlineWidth },
  fabWrap: { position: 'absolute', right: 18, bottom: 18 },
});
