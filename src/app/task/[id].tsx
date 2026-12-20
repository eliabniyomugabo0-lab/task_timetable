import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarModal, QuickDateStrip, TimeStepper } from '../../components/DateTimePickers';
import { Chip } from '../../components/ui';
import { useTaskStore, type TaskDraft } from '../../store/tasks';
import { priorityColors, useTheme, CATEGORY_PALETTE } from '../../theme';
import { PRIORITY_ORDER, RECURRENCE_LABELS, type Priority, type RecurrenceType, type Subtask } from '../../types';
import { todayISO } from '../../utils/date';
import { uid } from '../../utils/id';

export default function TaskEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tasks = useTaskStore((s) => s.tasks);
  const categories = useTaskStore((s) => s.categories);
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const toggleTask = useTaskStore((s) => s.toggleTask);

  const existing = id && id !== 'new' ? tasks.find((t) => t.id === id) ?? null : null;
  const isNew = !existing;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [priority, setPriority] = useState<Priority>(existing?.priority ?? 'medium');
  const [categoryId, setCategoryId] = useState<string | null>(existing?.categoryId ?? null);
  const [date, setDate] = useState<string | null>(existing?.date ?? (isNew ? todayISO() : null));
  const [startTime, setStartTime] = useState<string | null>(existing?.startTime ?? null);
  const [endTime, setEndTime] = useState<string | null>(existing?.endTime ?? null);
  const [recurrence, setRecurrence] = useState<RecurrenceType>(existing?.recurrence ?? 'none');
  const [subtasks, setSubtasks] = useState<Subtask[]>(existing?.subtasks ?? []);
  const [newSub, setNewSub] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);

  const canSave = title.trim().length > 0;

  const buildDraft = (): TaskDraft => ({
    title,
    notes,
    priority,
    categoryId,
    date,
    startTime,
    endTime,
    recurrence,
    subtasks,
  });

  const onSave = () => {
    if (!canSave) return;
    if (existing) {
      updateTask(existing.id, buildDraft());
    } else {
      addTask(buildDraft());
    }
    router.back();
  };

  const onDelete = () => {
    if (!existing) return;
    const run = () => {
      deleteTask(existing.id);
      router.back();
    };
    if (Platform.OS === 'web') {
      if ((globalThis as any).confirm?.('Delete this task?')) run();
    } else {
      Alert.alert('Delete task', `"${existing.title}" will be removed.`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: run },
      ]);
    }
  };

  const addSubtask = () => {
    const t = newSub.trim();
    if (!t) return;
    setSubtasks((s) => [...s, { id: uid('st'), title: t, done: false }]);
    setNewSub('');
  };

  const recurrenceKeys = Object.keys(RECURRENCE_LABELS) as RecurrenceType[];

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.bg }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
          <Pressable onPress={() => router.back()} hitSlop={8} style={styles.headBtn}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </Pressable>
          <Text style={[styles.headTitle, { color: theme.colors.text }]}>{isNew ? 'New task' : 'Edit task'}</Text>
          <Pressable
            onPress={onSave}
            disabled={!canSave}
            hitSlop={8}
            style={[styles.saveBtn, { backgroundColor: canSave ? theme.colors.primary : theme.colors.surfaceAlt, borderRadius: theme.radius.pill }]}
          >
            <Text style={{ color: canSave ? theme.colors.onPrimary : theme.colors.textFaint, fontWeight: '800', fontSize: 14 }}>Save</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {existing ? (
            <Pressable
              onPress={
                existing.recurrence !== 'none'
                  ? () => {
                      Alert.alert(
                        'Complete Task',
                        'This task repeats. How would you like to complete it?',
                        [
                          { text: 'This instance only', style: 'default', onPress: () => toggleTask(existing.id, 'instance') },
                          { text: 'All future instances', style: 'destructive', onPress: () => toggleTask(existing.id, 'all') },
                          { text: 'Cancel', style: 'cancel' },
                        ],
                        { cancelable: true }
                      );
                    }
                  : () => toggleTask(existing.id, existing.completed ? 'all' : 'instance')
              }
              style={[styles.completeRow, { backgroundColor: existing.completed ? `${theme.colors.success}18` : theme.colors.surface, borderColor: existing.completed ? theme.colors.success : theme.colors.border, borderRadius: theme.radius.lg }]}
            >
              <View style={[styles.bigCheck, { borderColor: existing.completed ? theme.colors.success : theme.colors.textFaint, backgroundColor: existing.completed ? theme.colors.success : 'transparent' }]}>
                {existing.completed ? <Ionicons name="checkmark" size={18} color="#fff" /> : null}
              </View>
              <Text style={[styles.completeText, { color: existing.completed ? theme.colors.success : theme.colors.text }]}>
                {existing.completed ? 'Completed' : 'Mark as complete'}
              </Text>
            </Pressable>
          ) : null}

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Task title"
            placeholderTextColor={theme.colors.textFaint}
            autoFocus={isNew}
            style={[styles.titleInput, { color: theme.colors.text }]}
          />
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Add notes…"
            placeholderTextColor={theme.colors.textFaint}
            multiline
            style={[styles.notesInput, { color: theme.colors.textMuted, backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.md }]}
          />

          {/* Priority */}
          <Text style={[styles.label, { color: theme.colors.textMuted }]}>Priority</Text>
          <View style={styles.chipWrap}>
            {PRIORITY_ORDER.map((p) => {
              const color = priorityColors[p][theme.dark ? 'dark' : 'light'];
              const on = priority === p;
              return (
                <Pressable
                  key={p}
                  onPress={() => setPriority(p)}
                  style={[styles.prioChip, { backgroundColor: on ? color : theme.colors.surfaceAlt, borderRadius: theme.radius.pill, borderColor: on ? color : 'transparent' }]}
                >
                  <View style={[styles.prioDot, { backgroundColor: on ? '#fff' : color }]} />
                  <Text style={{ color: on ? '#fff' : theme.colors.textMuted, fontWeight: '700', fontSize: 13, textTransform: 'capitalize' }}>{p}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Category */}
          <Text style={[styles.label, { color: theme.colors.textMuted }]}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
            <Chip theme={theme} label="None" active={categoryId == null} onPress={() => setCategoryId(null)} />
            {categories.map((c) => (
              <Chip key={c.id} theme={theme} label={c.name} color={c.color} active={categoryId === c.id} onPress={() => setCategoryId(categoryId === c.id ? null : c.id)} />
            ))}
          </ScrollView>

          {/* Date */}
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: theme.colors.textMuted, marginBottom: 0 }]}>Date</Text>
            <Pressable onPress={() => setShowCalendar(true)} style={[styles.pickBtn, { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill }]}>
              <Ionicons name="calendar" size={15} color={theme.colors.primary} />
              <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 13, marginLeft: 6 }}>Pick date</Text>
            </Pressable>
          </View>
          <QuickDateStrip theme={theme} value={date} onChange={setDate} />

          {/* Time */}
          <Text style={[styles.label, { color: theme.colors.textMuted }]}>Time</Text>
          <View style={styles.timeRow}>
            <TimeStepper theme={theme} label="Start" value={startTime} onChange={(v) => { setStartTime(v); if (v && endTime && endTime < v) setEndTime(null); }} />
            <TimeStepper theme={theme} label="End" value={endTime} onChange={setEndTime} />
          </View>

          {/* Recurrence */}
          <Text style={[styles.label, { color: theme.colors.textMuted }]}>Repeat</Text>
          <View style={styles.chipWrap}>
            {recurrenceKeys.map((r) => (
              <Chip key={r} theme={theme} label={RECURRENCE_LABELS[r]} active={recurrence === r} onPress={() => setRecurrence(r)} />
            ))}
          </View>

          {/* Subtasks */}
          <Text style={[styles.label, { color: theme.colors.textMuted }]}>Subtasks {subtasks.length ? `(${subtasks.filter((s) => s.done).length}/${subtasks.length})` : ''}</Text>
          <View style={[styles.subCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg }]}>
            {subtasks.map((s, i) => (
              <View key={s.id} style={[styles.subRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border }]}>
                <Pressable
                  onPress={() => setSubtasks((prev) => prev.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)))}
                  style={[styles.subCheck, { borderColor: s.done ? theme.colors.success : theme.colors.textFaint, backgroundColor: s.done ? theme.colors.success : 'transparent' }]}
                >
                  {s.done ? <Ionicons name="checkmark" size={13} color="#fff" /> : null}
                </Pressable>
                <Text style={[styles.subText, { color: s.done ? theme.colors.textFaint : theme.colors.text }]} numberOfLines={2}>{s.title}</Text>
                <Pressable onPress={() => setSubtasks((prev) => prev.filter((x) => x.id !== s.id))} hitSlop={8}>
                  <Ionicons name="close" size={17} color={theme.colors.textFaint} />
                </Pressable>
              </View>
            ))}
            <View style={[styles.subAdd, subtasks.length > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border }]}>
              <Ionicons name="add" size={18} color={theme.colors.textFaint} />
              <TextInput
                value={newSub}
                onChangeText={setNewSub}
                placeholder="Add a subtask"
                placeholderTextColor={theme.colors.textFaint}
                onSubmitEditing={addSubtask}
                returnKeyType="done"
                style={[styles.subInput, { color: theme.colors.text }]}
              />
              <Pressable onPress={addSubtask} disabled={!newSub.trim()} hitSlop={8}>
                <Text style={{ color: newSub.trim() ? theme.colors.primary : theme.colors.textFaint, fontWeight: '800', fontSize: 13 }}>Add</Text>
              </Pressable>
            </View>
          </View>

          {existing ? (
            <Pressable onPress={onDelete} style={[styles.deleteBtn, { borderRadius: theme.radius.lg, borderColor: theme.colors.danger }]}>
              <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
              <Text style={{ color: theme.colors.danger, fontWeight: '700', fontSize: 14.5, marginLeft: 8 }}>Delete task</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <CalendarModal theme={theme} visible={showCalendar} initialDate={date} onClose={() => setShowCalendar(false)} onSelect={(iso) => { setDate(iso); setShowCalendar(false); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  headBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headTitle: { fontSize: 16, fontWeight: '800' },
  saveBtn: { paddingHorizontal: 18, paddingVertical: 9 },
  completeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 1.5, marginBottom: 14 },
  bigCheck: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  completeText: { fontSize: 15, fontWeight: '700' },
  titleInput: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4, paddingVertical: 6 },
  notesInput: { fontSize: 14.5, minHeight: 74, textAlignVertical: 'top', padding: 12, marginTop: 8, borderWidth: StyleSheet.hairlineWidth, lineHeight: 20 },
  label: { fontSize: 12.5, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 22, marginBottom: 10 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 },
  pickBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  prioChip: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 13, paddingVertical: 8, borderWidth: 1 },
  prioDot: { width: 8, height: 8, borderRadius: 4 },
  timeRow: { flexDirection: 'row', gap: 10 },
  subCard: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 11 },
  subCheck: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  subText: { flex: 1, fontSize: 14.5, fontWeight: '500' },
  subAdd: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10 },
  subInput: { flex: 1, fontSize: 14.5, paddingVertical: 0 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderWidth: 1.5, marginTop: 26 },
});
