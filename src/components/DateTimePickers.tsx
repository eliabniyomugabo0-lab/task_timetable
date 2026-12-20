import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Theme } from '../theme';
import {
  addDays,
  fromISODate,
  toISODate,
  todayISO,
  WEEKDAY_LETTER,
  minutesToTime,
  timeToMinutes,
  formatTime,
} from '../utils/date';

/** Full-screen calendar month picker, works identically on web/native. */
export function CalendarModal({
  theme,
  visible,
  initialDate,
  onClose,
  onSelect,
  allowClear = true,
}: {
  theme: Theme;
  visible: boolean;
  initialDate: string | null;
  onClose: () => void;
  onSelect: (iso: string | null) => void;
  allowClear?: boolean;
}) {
  const today = todayISO();
  const [cursor, setCursor] = useState<string>(initialDate ?? today);

  React.useEffect(() => {
    if (visible) setCursor(initialDate ?? today);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const grid = useMemo(() => {
    const base = fromISODate(cursor);
    const year = base.getFullYear();
    const month = base.getMonth();
    const first = new Date(year, month, 1);
    const startPad = first.getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < startPad; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(toISODate(new Date(year, month, d)));
    while (cells.length % 7 !== 0) cells.push(null);
    const monthLabel = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    return { cells, monthLabel };
  }, [cursor]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalWrap, { backgroundColor: theme.colors.overlay }]}>
        <Pressable style={styles.modalBackdrop} onPress={onClose} />
        <View
          style={[
            styles.calendar,
            { backgroundColor: theme.colors.surface, borderRadius: theme.radius.xl, borderColor: theme.colors.border },
          ]}
        >
          <View style={styles.calHead}>
            <Pressable onPress={() => setCursor((c) => addDays(firstOfMonth(c), -1))} style={styles.navBtn} hitSlop={8}>
              <Ionicons name="chevron-back" size={22} color={theme.colors.text} />
            </Pressable>
            <Text style={[styles.calTitle, { color: theme.colors.text }]}>{grid.monthLabel}</Text>
            <Pressable onPress={() => setCursor((c) => addDays(lastOfMonth(c), 1))} style={styles.navBtn} hitSlop={8}>
              <Ionicons name="chevron-forward" size={22} color={theme.colors.text} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAY_LETTER.map((l, i) => (
              <Text key={i} style={[styles.weekLetter, { color: theme.colors.textFaint }]}>
                {l}
              </Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {grid.cells.map((iso, i) => {
              if (!iso) return <View key={i} style={styles.dayCell} />;
              const selected = iso === initialDate;
              const isToday = iso === today;
              const dayNum = Number(iso.slice(8, 10));
              return (
                <Pressable
                  key={i}
                  onPress={() => onSelect(iso)}
                  style={[
                    styles.dayCellInner,
                    {
                      backgroundColor: selected ? theme.colors.primary : 'transparent',
                      borderRadius: theme.radius.md,
                      borderColor: isToday && !selected ? theme.colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      { color: selected ? theme.colors.onPrimary : isToday ? theme.colors.primary : theme.colors.text },
                    ]}
                  >
                    {dayNum}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.calActions}>
            {allowClear ? (
              <Pressable onPress={() => onSelect(null)} style={[styles.calBtn, { backgroundColor: theme.colors.surfaceAlt }]}>
                <Text style={{ color: theme.colors.textMuted, fontWeight: '700' }}>Clear</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => onSelect(today)} style={[styles.calBtn, { backgroundColor: theme.colors.primarySoft }]}>
              <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Today</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function firstOfMonth(iso: string): string {
  const d = fromISODate(iso);
  return toISODate(new Date(d.getFullYear(), d.getMonth(), 1));
}
function lastOfMonth(iso: string): string {
  const d = fromISODate(iso);
  return toISODate(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

/** Compact horizontal strip of upcoming days for quick scheduling. */
export function QuickDateStrip({
  theme,
  value,
  onChange,
  days = 14,
}: {
  theme: Theme;
  value: string | null;
  onChange: (iso: string | null) => void;
  days?: number;
}) {
  const today = todayISO();
  const list = useMemo(() => Array.from({ length: days }, (_, i) => addDays(today, i)), [today, days]);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
      <Pressable
        onPress={() => onChange(null)}
        style={[styles.qChip, { backgroundColor: value == null ? theme.colors.primary : theme.colors.surfaceAlt, borderRadius: theme.radius.md }]}
      >
        <Text style={{ color: value == null ? theme.colors.onPrimary : theme.colors.textMuted, fontWeight: '700', fontSize: 12.5 }}>
          No date
        </Text>
      </Pressable>
      {list.map((iso) => {
        const on = iso === value;
        const d = fromISODate(iso);
        return (
          <Pressable
            key={iso}
            onPress={() => onChange(iso)}
            style={[
              styles.qChip,
              { backgroundColor: on ? theme.colors.primary : theme.colors.surfaceAlt, borderRadius: theme.radius.md, minWidth: 54 },
            ]}
          >
            <Text style={{ color: on ? theme.colors.onPrimary : theme.colors.textFaint, fontSize: 11, fontWeight: '600' }}>
              {d.toLocaleDateString(undefined, { weekday: 'short' })}
            </Text>
            <Text style={{ color: on ? theme.colors.onPrimary : theme.colors.text, fontSize: 16, fontWeight: '800', marginTop: 2 }}>
              {d.getDate()}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** +/- steppers for hour and minute, avoiding native time-picker deps. */
export function TimeStepper({
  theme,
  label,
  value,
  onChange,
}: {
  theme: Theme;
  label: string;
  value: string | null;
  onChange: (hhmm: string | null) => void;
}) {
  const mins = timeToMinutes(value) ?? 9 * 60;
  const bump = (delta: number) => {
    const next = Math.max(0, Math.min(24 * 60 - 1, mins + delta));
    onChange(minutesToTime(next));
  };
  return (
    <View style={[styles.timeStepper, { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.md }]}>
      <Text style={[styles.timeLabel, { color: theme.colors.textMuted }]}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable onPress={() => (value ? bump(-15) : onChange(minutesToTime(mins)))} style={styles.stepBtn} hitSlop={6}>
          <Ionicons name={value ? 'remove' : 'add'} size={18} color={theme.colors.text} />
        </Pressable>
        <Text style={[styles.timeValue, { color: value ? theme.colors.text : theme.colors.textFaint }]}>
          {value ? formatTime(value) : '—'}
        </Text>
        {value ? (
          <Pressable onPress={() => bump(15)} style={styles.stepBtn} hitSlop={6}>
            <Ionicons name="add" size={18} color={theme.colors.text} />
          </Pressable>
        ) : null}
      </View>
      {value ? (
        <Pressable onPress={() => onChange(null)} hitSlop={6}>
          <Text style={{ color: theme.colors.textFaint, fontSize: 11.5, fontWeight: '600' }}>clear</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  modalWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalBackdrop: StyleSheet.absoluteFill,
  calendar: { width: '100%', maxWidth: 360, padding: 16, borderWidth: StyleSheet.hairlineWidth },
  calHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  calTitle: { fontSize: 16, fontWeight: '800' },
  navBtn: { padding: 4 },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekLetter: { flex: 1, textAlign: 'center', fontSize: 11.5, fontWeight: '700' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 2 },
  dayCellInner: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  dayNum: { fontSize: 14, fontWeight: '600' },
  calActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  calBtn: { flex: 1, paddingVertical: 11, alignItems: 'center', borderRadius: 12 },
  qChip: { paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, alignItems: 'center', justifyContent: 'center' },
  timeStepper: { padding: 12, alignItems: 'center', gap: 6, flex: 1 },
  timeLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  timeValue: { fontSize: 16, fontWeight: '800', minWidth: 78, textAlign: 'center' },
});
