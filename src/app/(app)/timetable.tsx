import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { EmptyState, Fab } from '../../components/ui';
import { useResponsive } from '../../hooks/useResponsive';
import { occursOn } from '../../store/selectors';
import { useTaskStore } from '../../store/tasks';
import { useTheme } from '../../theme';
import {
  addDays,
  formatLongDate,
  formatTime,
  fromISODate,
  relativeDayLabel,
  timeToMinutes,
  todayISO,
  weekDays,
  WEEKDAY_SHORT,
} from '../../utils/date';
import { useSettingsStore } from '../../store/settings';
import type { Task } from '../../types';

const DAY_START = 6 * 60; // 06:00
const DAY_END = 23 * 60; // 23:00
const HOUR_H = 58;

type Mode = 'day' | 'week';

interface Positioned {
  task: Task;
  start: number;
  end: number;
  lane: number;
  lanes: number;
}

function layoutDay(tasks: Task[]): { positioned: Positioned[]; anytime: Task[] } {
  const timed = tasks
    .filter((t) => timeToMinutes(t.startTime) != null)
    .map((t) => {
      const s = timeToMinutes(t.startTime)!;
      const e = timeToMinutes(t.endTime) ?? s + 30;
      return { task: t, start: Math.max(s, DAY_START), end: Math.min(Math.max(e, s + 20), DAY_END) };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const positioned: Positioned[] = [];
  let cluster: typeof timed = [];
  let clusterEnd = -1;

  const flush = () => {
    if (!cluster.length) return;
    const lanes: number[] = [];
    cluster.forEach((item) => {
      let lane = lanes.findIndex((end) => end <= item.start);
      if (lane === -1) {
        lanes.push(item.end);
        lane = lanes.length - 1;
      } else {
        lanes[lane] = item.end;
      }
      positioned.push({ ...item, lane, lanes: 0 });
    });
    positioned.forEach((p) => {
      if (cluster.some((c) => c.task.id === p.task.id)) p.lanes = lanes.length;
    });
    cluster = [];
    clusterEnd = -1;
  };

  for (const item of timed) {
    if (cluster.length && item.start >= clusterEnd) flush();
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, item.end);
  }
  flush();

  const anytime = tasks.filter((t) => timeToMinutes(t.startTime) == null);
  return { positioned, anytime };
}

export default function TimetableScreen() {
  const theme = useTheme();
  const { isWide } = useResponsive();
  const tasks = useTaskStore((s) => s.tasks);
  const categories = useTaskStore((s) => s.categories);
  const weekStartsOnSunday = useSettingsStore((s) => s.settings.weekStartsOnSunday);
  const [selected, setSelected] = useState(todayISO());
  const [mode, setMode] = useState<Mode>('day');

  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const week = useMemo(() => weekDays(selected, weekStartsOnSunday), [selected, weekStartsOnSunday]);
  const dayTasks = useMemo(() => tasks.filter((t) => occursOn(t, selected)), [tasks, selected]);
  const { positioned, anytime } = useMemo(() => layoutDay(dayTasks), [dayTasks]);

  const hours = useMemo(() => {
    const out: number[] = [];
    for (let m = DAY_START; m < DAY_END; m += 60) out.push(m);
    return out;
  }, []);

  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const showNow = selected === todayISO() && nowMin >= DAY_START && nowMin <= DAY_END;

  const shiftWeek = (dir: number) => setSelected((s) => addDays(s, dir * 7));

  return (
    <Screen theme={theme} scrollPad={isWide ? 24 : 16}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Schedule</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
            {mode === 'day' ? formatLongDate(selected) : `Week of ${relativeDayLabel(week[0])}`}
          </Text>
        </View>
        <View style={[styles.seg, { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill }]}>
          {(['day', 'week'] as Mode[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={[styles.segBtn, { backgroundColor: mode === m ? theme.colors.surface : 'transparent', borderRadius: theme.radius.pill }]}
            >
              <Text style={{ color: mode === m ? theme.colors.primary : theme.colors.textMuted, fontWeight: '700', fontSize: 13, textTransform: 'capitalize' }}>
                {m}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Week strip */}
      <View style={styles.weekStripRow}>
        <Pressable onPress={() => shiftWeek(-1)} hitSlop={8} style={{ paddingRight: 6 }}>
          <Ionicons name="chevron-back" size={20} color={theme.colors.textMuted} />
        </Pressable>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {week.map((iso) => {
            const d = fromISODate(iso);
            const on = iso === selected;
            const isToday = iso === todayISO();
            const hasTasks = tasks.some((t) => occursOn(t, iso));
            return (
              <Pressable
                key={iso}
                onPress={() => {
                  setSelected(iso);
                  setMode('day');
                }}
                style={[
                  styles.dayChip,
                  {
                    backgroundColor: on ? theme.colors.primary : theme.colors.surface,
                    borderColor: isToday && !on ? theme.colors.primary : theme.colors.border,
                    borderRadius: theme.radius.lg,
                  },
                ]}
              >
                <Text style={{ color: on ? theme.colors.onPrimary : theme.colors.textFaint, fontSize: 11, fontWeight: '700' }}>
                  {WEEKDAY_SHORT[d.getDay()]}
                </Text>
                <Text style={{ color: on ? theme.colors.onPrimary : theme.colors.text, fontSize: 18, fontWeight: '800', marginTop: 2 }}>
                  {d.getDate()}
                </Text>
                <View style={[styles.dayDot, { backgroundColor: on ? '#fff' : hasTasks ? theme.colors.primary : 'transparent' }]} />
              </Pressable>
            );
          })}
        </ScrollView>
        <Pressable onPress={() => shiftWeek(1)} hitSlop={8} style={{ paddingLeft: 6 }}>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
        </Pressable>
      </View>

      {mode === 'day' ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 120, paddingTop: 8 }} showsVerticalScrollIndicator={false}>
          {positioned.length === 0 && anytime.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg }]}>
              <EmptyState theme={theme} icon="calendar-outline" title="Nothing scheduled" message="Add timed tasks to build your timetable." />
            </View>
          ) : (
            <>
              <View style={[styles.grid, { borderColor: theme.colors.border }]}>
                {hours.map((m) => (
                  <View key={m} style={[styles.hourRow, { height: HOUR_H, borderColor: theme.colors.border }]}>
                    <Text style={[styles.hourLabel, { color: theme.colors.textFaint }]}>{formatTime(`${String(Math.floor(m / 60)).padStart(2, '0')}:00`)}</Text>
                  </View>
                ))}

                {showNow ? (
                  <View style={[styles.nowLine, { top: ((nowMin - DAY_START) / 60) * HOUR_H, backgroundColor: theme.colors.danger }]}>
                    <View style={[styles.nowDot, { backgroundColor: theme.colors.danger }]} />
                  </View>
                ) : null}

                {positioned.map((p) => {
                  const top = ((p.start - DAY_START) / 60) * HOUR_H;
                  const height = Math.max(28, ((p.end - p.start) / 60) * HOUR_H - 4);
                  const cat = p.task.categoryId ? catById[p.task.categoryId] : null;
                  const color = cat?.color ?? theme.colors.primary;
                  const widthPct = 100 / p.lanes;
                  const leftPct = widthPct * p.lane;
                  return (
                    <Pressable
                      key={p.task.id}
                      onPress={() => router.push(`/task/${p.task.id}`)}
                      style={[
                        styles.block,
                        {
                          top,
                          height,
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: `${color}22`,
                          borderLeftColor: color,
                          borderRadius: theme.radius.sm,
                          opacity: p.task.completed ? 0.55 : 1,
                        },
                      ]}
                    >
                      <Text numberOfLines={1} style={[styles.blockTitle, { color: theme.colors.text }]}>
                        {p.task.title}
                      </Text>
                      <Text numberOfLines={1} style={[styles.blockTime, { color: theme.colors.textMuted }]}>
                        {formatTime(p.task.startTime)} – {formatTime(p.task.endTime)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {anytime.length ? (
                <View style={{ marginTop: 18 }}>
                  <Text style={[styles.anytimeTitle, { color: theme.colors.textMuted }]}>Anytime</Text>
                  <View style={styles.anytimeList}>
                    {anytime.map((t) => {
                      const cat = t.categoryId ? catById[t.categoryId] : null;
                      return (
                        <Pressable
                          key={t.id}
                          onPress={() => router.push(`/task/${t.id}`)}
                          style={[styles.anytimeItem, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.md }]}
                        >
                          <View style={[styles.anytimeDot, { backgroundColor: cat?.color ?? theme.colors.textFaint }]} />
                          <Text numberOfLines={1} style={[styles.anytimeText, { color: t.completed ? theme.colors.textFaint : theme.colors.text }]}>{t.title}</Text>
                          {t.completed ? <Ionicons name="checkmark-circle" size={18} color={theme.colors.success} /> : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}
            </>
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 120, paddingTop: 8 }} showsVerticalScrollIndicator={false}>
          {week.map((iso) => {
            const list = tasks.filter((t) => occursOn(t, iso)).sort((a, b) => (timeToMinutes(a.startTime) ?? 9999) - (timeToMinutes(b.startTime) ?? 9999));
            const isToday = iso === todayISO();
            return (
              <View key={iso} style={{ marginBottom: 16 }}>
                <Pressable onPress={() => { setSelected(iso); setMode('day'); }} style={styles.weekDayHead}>
                  <Text style={[styles.weekDayTitle, { color: isToday ? theme.colors.primary : theme.colors.text }]}>
                    {relativeDayLabel(iso)}
                  </Text>
                  <Text style={[styles.weekDayCount, { color: theme.colors.textFaint }]}>{list.length ? `${list.length} tasks` : '—'}</Text>
                </Pressable>
                {list.length ? (
                  <View style={styles.weekList}>
                    {list.map((t) => {
                      const cat = t.categoryId ? catById[t.categoryId] : null;
                      return (
                        <Pressable key={t.id} onPress={() => router.push(`/task/${t.id}`)} style={[styles.weekItem, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.md }]}>
                          <View style={[styles.weekItemBar, { backgroundColor: cat?.color ?? theme.colors.primary }]} />
                          <View style={{ flex: 1 }}>
                            <Text numberOfLines={1} style={[styles.weekItemTitle, { color: t.completed ? theme.colors.textFaint : theme.colors.text }]}>{t.title}</Text>
                            <Text style={[styles.weekItemTime, { color: theme.colors.textMuted }]}>
                              {t.startTime ? `${formatTime(t.startTime)}${t.endTime ? ` – ${formatTime(t.endTime)}` : ''}` : 'Anytime'}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      )}

      {!isWide ? (
        <View style={styles.fabWrap} pointerEvents="box-none">
          <Fab theme={theme} onPress={() => router.push('/task/new')} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 10, marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.6 },
  subtitle: { fontSize: 13, marginTop: 2, fontWeight: '500' },
  seg: { flexDirection: 'row', padding: 3 },
  segBtn: { paddingHorizontal: 14, paddingVertical: 7 },
  weekStripRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dayChip: { width: 50, paddingVertical: 8, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, marginRight: 0 },
  dayDot: { width: 5, height: 5, borderRadius: 3, marginTop: 5 },
  grid: { position: 'relative', borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, overflow: 'hidden', paddingLeft: 54 },
  hourRow: { borderBottomWidth: StyleSheet.hairlineWidth, justifyContent: 'flex-start' },
  hourLabel: { position: 'absolute', left: -50, top: -7, fontSize: 11, fontWeight: '600', width: 46, textAlign: 'right' },
  nowLine: { position: 'absolute', left: 0, right: 0, height: 2, zIndex: 5 },
  nowDot: { position: 'absolute', left: 46, top: -3, width: 8, height: 8, borderRadius: 4 },
  block: { position: 'absolute', paddingHorizontal: 8, paddingVertical: 5, borderLeftWidth: 3, justifyContent: 'center', overflow: 'hidden' },
  blockTitle: { fontSize: 13, fontWeight: '700' },
  blockTime: { fontSize: 11, marginTop: 1, fontWeight: '500' },
  anytimeTitle: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  anytimeList: { gap: 8 },
  anytimeItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 11, borderWidth: StyleSheet.hairlineWidth },
  anytimeDot: { width: 9, height: 9, borderRadius: 5 },
  anytimeText: { flex: 1, fontSize: 14.5, fontWeight: '600' },
  weekDayHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  weekDayTitle: { fontSize: 16, fontWeight: '800' },
  weekDayCount: { fontSize: 12, fontWeight: '600' },
  weekList: { gap: 8 },
  weekItem: { flexDirection: 'row', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  weekItemBar: { width: 4, alignSelf: 'stretch' },
  weekItemTitle: { fontSize: 14.5, fontWeight: '600' },
  weekItemTime: { fontSize: 12, marginTop: 2 },
  emptyCard: { borderWidth: StyleSheet.hairlineWidth },
  fabWrap: { position: 'absolute', right: 18, bottom: 18 },
});
