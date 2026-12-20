import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { ProgressBar, SectionTitle } from '../../components/ui';
import { useResponsive } from '../../hooks/useResponsive';
import { computeStats } from '../../store/selectors';
import { useTaskStore } from '../../store/tasks';
import { priorityColors, useTheme } from '../../theme';
import { PRIORITY_ORDER, type Priority } from '../../types';
import { formatShortDate } from '../../utils/date';

export default function StatsScreen() {
  const theme = useTheme();
  const { isWide, columns } = useResponsive();
  const tasks = useTaskStore((s) => s.tasks);
  const stats = useMemo(() => computeStats(tasks), [tasks]);

  const maxBar = Math.max(1, ...stats.last7Days.map((d) => Math.max(d.created, d.completed)));

  const cards = [
    { label: 'Completed', value: stats.completed, icon: 'checkmark-done' as const, color: theme.colors.success },
    { label: 'Active', value: stats.active, icon: 'flash' as const, color: theme.colors.primary },
    { label: 'Due today', value: stats.dueToday, icon: 'today' as const, color: theme.colors.accent },
    { label: 'Overdue', value: stats.overdue, icon: 'alert-circle' as const, color: theme.colors.danger },
  ];

  return (
    <Screen theme={theme} scrollPad={isWide ? 24 : 16}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120, paddingTop: 10 }} showsVerticalScrollIndicator={false}>
        <SectionTitle theme={theme} title="Insights" subtitle="Your productivity at a glance" />

        {/* Completion hero */}
        <View style={[styles.heroCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.xl }]}>
          <View style={styles.heroRingWrap}>
            <View style={[styles.heroRing, { borderColor: theme.colors.track }]}>
              <View style={[styles.heroRingInner, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.heroPct, { color: theme.colors.text }]}>{stats.completionRate}%</Text>
                <Text style={[styles.heroPctLabel, { color: theme.colors.textMuted }]}>done</Text>
              </View>
            </View>
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            <View style={styles.streakRow}>
              <Ionicons name="flame" size={20} color={theme.colors.warning} />
              <Text style={[styles.streakText, { color: theme.colors.text }]}>{stats.streak}-day streak</Text>
            </View>
            <ProgressBar theme={theme} value={stats.completionRate / 100} color={theme.colors.primary} height={10} />
            <Text style={[styles.heroNote, { color: theme.colors.textMuted }]}>
              {stats.completed} of {stats.total} tasks completed overall.
            </Text>
          </View>
        </View>

        {/* Stat cards */}
        <View style={[styles.cardGrid, { flexDirection: isWide ? 'row' : 'row' }]}>
          {cards.map((c) => (
            <View
              key={c.label}
              style={[
                styles.statCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.lg,
                  width: isWide ? `${100 / columns - (columns > 2 ? 1 : 2)}%` : '47%',
                },
              ]}
            >
              <View style={[styles.statIcon, { backgroundColor: `${c.color}1F` }]}>
                <Ionicons name={c.icon} size={18} color={c.color} />
              </View>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>{c.value}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>{c.label}</Text>
            </View>
          ))}
        </View>

        {/* 7-day activity */}
        <View style={{ marginTop: 24 }}>
          <Text style={[styles.blockTitle, { color: theme.colors.text }]}>Last 7 days</Text>
          <View style={[styles.chartCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg }]}>
            <View style={styles.chart}>
              {stats.last7Days.map((d) => (
                <View key={d.iso} style={styles.barCol}>
                  <View style={styles.barPair}>
                    <View style={[styles.bar, { height: `${(d.created / maxBar) * 100}%`, backgroundColor: theme.colors.primary, opacity: 0.55 }]} />
                    <View style={[styles.bar, { height: `${(d.completed / maxBar) * 100}%`, backgroundColor: theme.colors.success }]} />
                  </View>
                  <Text style={[styles.barLabel, { color: theme.colors.textFaint }]}>{formatShortDate(d.iso).split(' ')[1] ?? formatShortDate(d.iso)}</Text>
                </View>
              ))}
            </View>
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.primary, opacity: 0.55 }]} />
                <Text style={[styles.legendText, { color: theme.colors.textMuted }]}>Created</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.success }]} />
                <Text style={[styles.legendText, { color: theme.colors.textMuted }]}>Completed</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Priority breakdown */}
        <View style={{ marginTop: 24 }}>
          <Text style={[styles.blockTitle, { color: theme.colors.text }]}>By priority</Text>
          <View style={[styles.chartCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg }]}>
            {PRIORITY_ORDER.map((p: Priority) => {
              const count = stats.byPriority[p];
              const frac = stats.total ? count / stats.total : 0;
              const color = priorityColors[p][theme.dark ? 'dark' : 'light'];
              return (
                <View key={p} style={styles.prioRow}>
                  <View style={[styles.prioDot, { backgroundColor: color }]} />
                  <Text style={[styles.prioLabel, { color: theme.colors.text }]}>{p[0].toUpperCase() + p.slice(1)}</Text>
                  <View style={{ flex: 1, marginHorizontal: 10 }}>
                    <ProgressBar theme={theme} value={frac} color={color} height={8} />
                  </View>
                  <Text style={[styles.prioCount, { color: theme.colors.textMuted }]}>{count}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 16, borderWidth: StyleSheet.hairlineWidth },
  heroRingWrap: { alignItems: 'center', justifyContent: 'center' },
  heroRing: { width: 92, height: 92, borderRadius: 46, borderWidth: 8, alignItems: 'center', justifyContent: 'center' },
  heroRingInner: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center' },
  heroPct: { fontSize: 20, fontWeight: '800' },
  heroPctLabel: { fontSize: 11, fontWeight: '600', marginTop: 1 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streakText: { fontSize: 15, fontWeight: '800' },
  heroNote: { fontSize: 12.5, lineHeight: 17 },
  cardGrid: { flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16, gap: 8 },
  statCard: { padding: 14, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  statIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 12.5, fontWeight: '600', marginTop: 2 },
  blockTitle: { fontSize: 17, fontWeight: '800', marginBottom: 10 },
  chartCard: { padding: 16, borderWidth: StyleSheet.hairlineWidth },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 6 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  barPair: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 104 },
  bar: { width: 9, borderRadius: 4, minHeight: 3 },
  barLabel: { fontSize: 10, fontWeight: '600', marginTop: 6 },
  legend: { flexDirection: 'row', gap: 16, marginTop: 12, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendText: { fontSize: 12, fontWeight: '600' },
  prioRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  prioDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  prioLabel: { fontSize: 13.5, fontWeight: '700', width: 70 },
  prioCount: { fontSize: 13, fontWeight: '700', width: 24, textAlign: 'right' },
});
