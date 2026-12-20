import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Platform } from 'react-native';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/ui';
import { useResponsive } from '../../hooks/useResponsive';
import { useSettingsStore } from '../../store/settings';
import { useTaskStore } from '../../store/tasks';
import { CATEGORY_PALETTE, useTheme } from '../../theme';
import type { ThemeMode } from '../../types';

function Row({ theme, icon, label, children }: { theme: ReturnType<typeof useTheme>; icon: keyof typeof Ionicons.glyphMap; label: string; children: React.ReactNode }) {
  return (
    <View style={[styles.row, { borderColor: theme.colors.border }]}>
      <View style={[styles.rowIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
        <Ionicons name={icon} size={18} color={theme.colors.primary} />
      </View>
      <Text style={[styles.rowLabel, { color: theme.colors.text }]}>{label}</Text>
      <View style={{ flex: 1, alignItems: 'flex-end' }}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const { isWide } = useResponsive();
  const { settings, setThemeMode, toggleWeekStart, toggleShowCompleted } = useSettingsStore();
  const categories = useTaskStore((s) => s.categories);
  const addCategory = useTaskStore((s) => s.addCategory);
  const deleteCategory = useTaskStore((s) => s.deleteCategory);
  const resetData = useTaskStore((s) => s.resetData);

  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState(CATEGORY_PALETTE[0]);

  const themeOptions: { key: ThemeMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'light', label: 'Light', icon: 'sunny' },
    { key: 'dark', label: 'Dark', icon: 'moon' },
    { key: 'system', label: 'Auto', icon: 'phone-portrait' },
  ];

  const doReset = () => {
    const run = () => resetData();
    if (Platform.OS === 'web') {
      if ((globalThis as any).confirm?.('Reset all tasks and categories to sample data?')) run();
    } else {
      Alert.alert('Reset data', 'Replace all tasks and categories with sample data?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: run },
      ]);
    }
  };

  return (
    <Screen theme={theme} scrollPad={isWide ? 24 : 16}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120, paddingTop: 10 }} showsVerticalScrollIndicator={false}>
        <SectionTitle theme={theme} title="Settings" subtitle="Personalize your workspace" />

        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg }]}>
          <Row theme={theme} icon="color-palette" label="Appearance">
            <View style={[styles.seg, { backgroundColor: theme.colors.surfaceAlt }]}>
              {themeOptions.map((o) => (
                <Pressable
                  key={o.key}
                  onPress={() => setThemeMode(o.key)}
                  style={[styles.segBtn, { backgroundColor: settings.themeMode === o.key ? theme.colors.surface : 'transparent', borderRadius: 8 }]}
                >
                  <Ionicons name={o.icon} size={15} color={settings.themeMode === o.key ? theme.colors.primary : theme.colors.textFaint} />
                </Pressable>
              ))}
            </View>
          </Row>

          <Row theme={theme} icon="calendar" label="Week starts on">
            <Pressable onPress={toggleWeekStart} style={[styles.togglePill, { backgroundColor: theme.colors.surfaceAlt }]}>
              <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 13 }}>
                {settings.weekStartsOnSunday ? 'Sunday' : 'Monday'}
              </Text>
            </Pressable>
          </Row>

          <Row theme={theme} icon="eye" label="Show completed">
            <Pressable
              onPress={toggleShowCompleted}
              style={[styles.switch, { backgroundColor: settings.showCompleted ? theme.colors.success : theme.colors.track }]}
            >
              <View style={[styles.knob, { transform: [{ translateX: settings.showCompleted ? 18 : 0 }] }]} />
            </Pressable>
          </Row>
        </View>

        {/* Categories */}
        <View style={{ marginTop: 24 }}>
          <Text style={[styles.blockTitle, { color: theme.colors.text }]}>Categories</Text>
          <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg }]}>
            {categories.map((c, i) => (
              <View key={c.id} style={[styles.catRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border }]}>
                <View style={[styles.catDot, { backgroundColor: c.color }]} />
                <Text style={[styles.catName, { color: theme.colors.text }]}>{c.name}</Text>
                <Pressable onPress={() => deleteCategory(c.id)} hitSlop={8} style={{ padding: 4 }}>
                  <Ionicons name="trash-outline" size={18} color={theme.colors.textFaint} />
                </Pressable>
              </View>
            ))}

            <View style={[styles.addRow, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border }]}>
              <TextInput
                value={catName}
                onChangeText={setCatName}
                placeholder="New category name"
                placeholderTextColor={theme.colors.textFaint}
                style={[styles.catInput, { color: theme.colors.text, backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.md }]}
              />
              <Pressable
                onPress={() => {
                  if (!catName.trim()) return;
                  addCategory(catName, catColor, 'pricetag');
                  setCatName('');
                }}
                style={[styles.addBtn, { backgroundColor: catName.trim() ? theme.colors.primary : theme.colors.surfaceAlt, borderRadius: theme.radius.md }]}
              >
                <Ionicons name="add" size={20} color={catName.trim() ? theme.colors.onPrimary : theme.colors.textFaint} />
              </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, padding: 14, paddingTop: 4 }}>
              {CATEGORY_PALETTE.map((c) => (
                <Pressable key={c} onPress={() => setCatColor(c)} style={[styles.palette, { backgroundColor: c }]}>
                  {catColor === c ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Danger zone */}
        <View style={{ marginTop: 24 }}>
          <Text style={[styles.blockTitle, { color: theme.colors.text }]}>Data</Text>
          <Pressable onPress={doReset} style={[styles.resetBtn, { borderColor: theme.colors.danger, borderRadius: theme.radius.lg }]}>
            <Ionicons name="refresh" size={18} color={theme.colors.danger} />
            <Text style={[styles.resetText, { color: theme.colors.danger }]}>Reset to sample data</Text>
          </Pressable>
          <Text style={[styles.version, { color: theme.colors.textFaint }]}>Daily Tasks Timetable · v1.0.0</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, gap: 12 },
  rowIcon: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontSize: 14.5, fontWeight: '600', flex: 1 },
  seg: { flexDirection: 'row', padding: 3, borderRadius: 10 },
  segBtn: { paddingHorizontal: 12, paddingVertical: 7 },
  togglePill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  switch: { width: 46, height: 28, borderRadius: 14, padding: 3, justifyContent: 'center' },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' },
  blockTitle: { fontSize: 17, fontWeight: '800', marginBottom: 10 },
  catRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  catDot: { width: 14, height: 14, borderRadius: 7 },
  catName: { flex: 1, fontSize: 14.5, fontWeight: '600' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, paddingBottom: 6 },
  catInput: { flex: 1, height: 42, paddingHorizontal: 12, fontSize: 14 },
  addBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  palette: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  resetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderWidth: 1.5 },
  resetText: { fontSize: 14.5, fontWeight: '700' },
  version: { textAlign: 'center', fontSize: 12, marginTop: 16, fontWeight: '500' },
});
